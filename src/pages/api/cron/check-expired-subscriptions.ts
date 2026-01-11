import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

type SubscriptionType = 'full_month' | 'half_month' | 'single_time';

/**
 * Cron job endpoint to check and update expired subscriptions
 * This should be called daily (e.g., via Vercel Cron or external scheduler)
 * 
 * Usage: POST /api/cron/check-expired-subscriptions
 * Authorization: Bearer <CRON_SECRET> (set in env vars)
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Verify cron secret for security
  const cronSecret = req.headers['authorization']?.replace('Bearer ', '');
  if (cronSecret !== process.env.CRON_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({ error: 'Server not configured' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, { 
    auth: { persistSession: false } 
  });

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get plan prices
    const planPrices: Record<SubscriptionType, number> = {
      'full_month': 2600,
      'half_month': 1800,
      'single_time': 1500,
    };

    // Fetch all active members whose subscriptions have expired
    const { data: expiredMembers, error: fetchError } = await adminClient
      .from('mess_members')
      .select('*')
      .eq('is_active', true)
      .not('expiry_date', 'is', null)
      .lt('expiry_date', today.toISOString());

    if (fetchError) {
      console.error('Error fetching expired members:', fetchError);
      return res.status(500).json({ error: 'Failed to fetch expired members' });
    }

    if (!expiredMembers || expiredMembers.length === 0) {
      return res.status(200).json({ 
        message: 'No expired subscriptions found',
        updated: 0 
      });
    }

    let updatedCount = 0;
    const updates: Array<{ memberId: string; status: string; newDue: number }> = [];

    // Process each expired member
    for (const member of expiredMembers) {
      const expiryDate = new Date(member.expiry_date);
      const subscriptionType = member.subscription_type as SubscriptionType;
      const currentPlanPrice = planPrices[subscriptionType] || 2600;
      
      // Calculate months overdue (roughly 30 days per month)
      const daysOverdue = Math.floor((today.getTime() - expiryDate.getTime()) / (24 * 60 * 60 * 1000));
      const monthsOverdue = Math.max(1, Math.floor(daysOverdue / 30));
      
      // Get current remaining dues
      const currentDue = Number(member.total_amount_due) || 0;
      const advancePayment = Number(member.advance_payment) || 0;
      
      // Calculate accumulated dues:
      // Previous remaining amount + (months overdue × plan price)
      const accumulatedDues = currentDue + (monthsOverdue * currentPlanPrice);
      
      // Update member to inactive with accumulated dues
      const { error: updateError } = await adminClient
        .from('mess_members')
        .update({
          is_active: false,
          payment_status: 'due',
          total_amount_due: accumulatedDues,
          updated_at: new Date().toISOString()
        })
        .eq('id', member.id);

      if (!updateError) {
        updatedCount++;
        updates.push({
          memberId: member.id,
          status: 'expired',
          newDue: accumulatedDues
        });
      } else {
        console.error(`Failed to update member ${member.id}:`, updateError);
      }
    }

    // Log the updates
    console.log(`✅ Subscription expiry check completed:`, {
      totalExpired: expiredMembers.length,
      updated: updatedCount,
      timestamp: new Date().toISOString()
    });

    return res.status(200).json({
      success: true,
      message: `Updated ${updatedCount} expired subscriptions`,
      updated: updatedCount,
      details: updates
    });

  } catch (error: any) {
    console.error('Cron job error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
