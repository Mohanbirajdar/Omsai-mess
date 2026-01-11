import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';
import { verifyPhonePeSignature } from '@/lib/payment-security';
import { paymentCallbackSchema } from '@/lib/validation';
import { strictRateLimit } from '@/lib/rate-limit';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Apply rate limiting
  const rateLimitResult = await strictRateLimit(req, res);
  if (rateLimitResult) return rateLimitResult;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // PhonePe sends payment callback data
    const callbackData = req.body;
    
    console.log('Payment callback received:', {
      merchantTransactionId: callbackData.merchantTransactionId,
      state: callbackData.state
    });

    // CRITICAL: Verify PhonePe signature
    const receivedSignature = req.headers['x-verify'] as string;
    const saltKey = process.env.PHONEPE_SALT_KEY;
    const saltIndex = process.env.PHONEPE_SALT_INDEX || '1';

    if (!saltKey) {
      console.error('PHONEPE_SALT_KEY not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    if (!receivedSignature) {
      console.error('Missing X-VERIFY header in payment callback');
      return res.status(401).json({ error: 'Unauthorized - Missing signature' });
    }

    // Verify signature
    const payload = Buffer.from(JSON.stringify(callbackData)).toString('base64');
    const isValidSignature = verifyPhonePeSignature(payload, receivedSignature, saltKey, saltIndex);

    if (!isValidSignature) {
      console.error('Invalid PhonePe signature detected - possible fraud attempt');
      return res.status(401).json({ error: 'Unauthorized - Invalid signature' });
    }

    // Validate callback data structure
    try {
      paymentCallbackSchema.parse(callbackData);
    } catch (validationError) {
      console.error('Invalid callback data structure:', validationError);
      return res.status(400).json({ error: 'Invalid callback data' });
    }

    // Basic processing flow:
    // 1. ✅ Signature verified
    // 2. Find payment row by merchantTransactionId and update status
    // 3. If success, create membership row

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    if (!supabaseUrl || !serviceRoleKey) {
      console.error('Service role key not configured; cannot finalize payment server-side');
      return res.status(500).json({ success: false, error: 'Server not configured' });
    }

    const serverSupabase = createClient(supabaseUrl, serviceRoleKey);

    const merchantTxnId = callbackData.merchantTransactionId || callbackData.merchantTransactionId || callbackData.merchantTransactionId;
    const phonepeTxnId = callbackData.transactionId || callbackData.phonepeTransactionId || null;
    const code = callbackData.code || callbackData.status || null; // e.g., PAYMENT_SUCCESS

    if (!merchantTxnId) {
      console.error('No merchantTransactionId in callback');
      return res.status(400).json({ success: false, error: 'Missing merchantTransactionId' });
    }

    // Find the pending payment
    const { data: payments, error: findErr } = await serverSupabase
      .from('payments')
      .select('*')
      .eq('phonepe_merchant_transaction_id', merchantTxnId)
      .limit(1)
      .maybeSingle();

    if (findErr) {
      console.error('Error finding payment row:', findErr);
    }

    const paymentRow: any = payments;

    // Update payment status and store phonepe transaction id
    const newStatus = (code && code.toString().toUpperCase().includes('SUCCESS')) ? 'success' : 'failed';

    try {
      await serverSupabase.from('payments').update({
        status: newStatus,
        phonepe_transaction_id: phonepeTxnId || null,
        updated_at: new Date().toISOString()
      }).eq('phonepe_merchant_transaction_id', merchantTxnId);
    } catch (uErr) {
      console.error('Failed to update payment row:', uErr);
    }

    if (newStatus === 'success') {
      // Create membership for the user (if payment row exists)
      try {
        const userId = paymentRow?.user_id;
        const messId = paymentRow?.mess_id;
        const subscriptionType = paymentRow?.subscription_type || 'full_month';

        if (userId && messId) {
          const joinDate = new Date();
          let expiry = new Date(joinDate.getTime());
          if (subscriptionType === 'half_month') {
            expiry.setDate(expiry.getDate() + 15);
          } else {
            expiry.setMonth(expiry.getMonth() + 1);
          }

          await serverSupabase.from('mess_members').insert([{
            user_id: userId,
            mess_id: messId,
            subscription_type: subscriptionType,
            payment_status: 'success',
            joining_date: joinDate.toISOString().split('T')[0],
            expiry_date: expiry.toISOString().split('T')[0],
            is_active: true,
            created_at: new Date().toISOString()
          }]);
        } else {
          console.warn('Payment row missing user_id or mess_id; skipping membership creation');
        }
      } catch (memErr) {
        console.error('Failed to create membership:', memErr);
      }
    }

    return res.status(200).json({ success: true, message: 'Callback processed' });

  } catch (error) {
    console.error('Payment callback error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}