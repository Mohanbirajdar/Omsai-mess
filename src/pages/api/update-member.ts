import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({ error: 'Server not configured' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

  if (!token) {
    return res.status(401).json({ error: 'Missing access token' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

  try {
    // Verify admin user
    const { data: userData, error: userError } = await adminClient.auth.getUser(token as string);
    if (userError || !userData?.user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    const callerId = userData.user.id;

    const { data: callerProfile, error: profileError } = await adminClient
      .from('users')
      .select('role, mess_id')
      .eq('id', callerId)
      .maybeSingle();

    if (profileError || !callerProfile || callerProfile.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update members' });
    }

    const { 
      memberId, 
      userId,
      name, 
      email, 
      phone, 
      parent_mobile,
      plan, 
      joinDate, 
      expiryDate,
      status,
      advancePayment,
      totalAmountDue
    } = req.body;

    console.log('Update member request body:', { 
      memberId, 
      userId, 
      name, 
      plan, 
      status, 
      advancePayment 
    }); // Debug log

    if (!memberId || !userId) {
      return res.status(400).json({ error: 'Missing member ID or user ID' });
    }

    // Validate required fields
    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone are required fields' });
    }

    // Note: Plan validation is done later after fetching existing member data
    // This allows admin to update other fields even if plan dropdown shows ₹0

    // Update user profile
    const { error: userUpdateError } = await adminClient
      .from('users')
      .update({
        name: name,
        email: email || null,
        mobile_number: phone,
        parent_mobile: parent_mobile || null
      })
      .eq('id', userId);

    if (userUpdateError) {
      console.error('Error updating user:', userUpdateError);
      return res.status(500).json({ error: 'Failed to update user profile' });
    }

    // Calculate payment status and member status based on amounts
    const amountPaid = Number(advancePayment) || 0;
    
    console.log('Received plan value:', plan); // Debug log
    
    // Get current member to check existing plan
    const { data: existingMember, error: fetchMemberError } = await adminClient
      .from('mess_members')
      .select('subscription_type, total_amount_due, expiry_date, advance_payment')
      .eq('id', memberId)
      .single();

    if (fetchMemberError) {
      console.error('Error fetching current member:', fetchMemberError);
      return res.status(500).json({ error: 'Failed to fetch member data' });
    }

    // Use existing plan if no new plan is provided or if plan is invalid
    const effectivePlan = plan || existingMember?.subscription_type;
    
    // Get plan price
    const planPrices: Record<string, number> = {
      'full_month': 2600,
      'half_month': 1800,
      'single_time': 1500,
    };
    
    const planPrice = effectivePlan ? planPrices[effectivePlan] : 0;
    
    console.log('Plan price lookup:', { plan, effectivePlan, planPrice, validPlans: Object.keys(planPrices) }); // Debug log
    
    if (!planPrice || planPrice <= 0) {
      console.error('Invalid or missing plan. Plan received:', plan, 'Existing plan:', existingMember?.subscription_type);
      return res.status(400).json({ 
        error: 'Invalid or missing subscription plan. Please ensure the member has a valid plan assigned.',
        receivedPlan: plan,
        existingPlan: existingMember?.subscription_type,
        validPlans: Object.keys(planPrices)
      });
    }
    
    // Check if subscription has expired
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiryDateObj = expiryDate ? new Date(expiryDate) : null;
    const isExpired = expiryDateObj ? expiryDateObj < today : false;
    
    let totalDueAmount = 0;
    
    // Check if owner manually set the totalAmountDue (override automatic calculation)
    if (totalAmountDue !== undefined && totalAmountDue !== null) {
      // Use manually set value from owner
      totalDueAmount = Number(totalAmountDue);
      console.log(`✏️ Owner manually set total due: ₹${totalDueAmount}`);
    } else if (isExpired && existingMember?.expiry_date) {
      // Calculate accumulated dues for expired subscription
      const oldExpiryDate = new Date(existingMember.expiry_date);
      const daysOverdue = Math.floor((today.getTime() - oldExpiryDate.getTime()) / (24 * 60 * 60 * 1000));
      const monthsOverdue = Math.max(1, Math.floor(daysOverdue / 30));
      
      // Previous remaining + accumulated months
      const previousRemaining = Number(existingMember.total_amount_due) || 0;
      totalDueAmount = previousRemaining + (monthsOverdue * planPrice);
      
      console.log(`⚠️ Expired subscription - Days overdue: ${daysOverdue}, Months: ${monthsOverdue}, Previous: ₹${previousRemaining}, Accumulated: ₹${totalDueAmount}`);
      
      // Subtract new payment from accumulated dues
      totalDueAmount = totalDueAmount - amountPaid;
    } else {
      // For non-expired subscriptions, calculate normally
      totalDueAmount = planPrice - amountPaid;
    }
    
    // Calculate remaining due (cannot be negative)
    const remaining = totalDueAmount > 0 ? totalDueAmount : 0;

    // Determine payment status based on amount paid
    let paymentStatus: 'success' | 'due' | 'pending' = 'due';
    let isActive = false;

    // If status is provided, use it to determine activation, otherwise calculate
    if (status) {
      isActive = status === 'active' || status === 'pending';
    }

    // If subscription is expired, force inactive status
    if (isExpired) {
      isActive = false;
      paymentStatus = 'due';
    } else if (amountPaid === 0) {
      paymentStatus = 'due';
      if (!status) isActive = false;
    } else if (amountPaid < planPrice) {
      paymentStatus = 'pending'; // Partial payment
      if (!status) isActive = true;
    } else if (remaining === 0) {
      paymentStatus = 'success'; // Full payment (including accumulated dues if any)
      if (!status) isActive = true;
    } else {
      paymentStatus = 'pending'; // Paid something but not all
      if (!status) isActive = true;
    }

    // Update membership details - use effectivePlan instead of plan
    const { error: memberUpdateError } = await adminClient
      .from('mess_members')
      .update({
        subscription_type: effectivePlan,
        joining_date: joinDate,
        expiry_date: expiryDate,
        advance_payment: amountPaid,
        total_amount_due: remaining, // Store remaining due, not plan price
        payment_status: paymentStatus,
        is_active: isActive
      })
      .eq('id', memberId);

    if (memberUpdateError) {
      console.error('Error updating membership:', memberUpdateError);
      console.error('Update data:', { plan, joinDate, expiryDate, amountPaid, remaining, paymentStatus, isActive });
      return res.status(500).json({ 
        error: 'Failed to update membership', 
        details: memberUpdateError.message,
        hint: memberUpdateError.hint 
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Member updated successfully',
      paymentStatus: paymentStatus,
      planPrice: planPrice,
      amountPaid: amountPaid,
      remainingDue: remaining
    });

  } catch (error: any) {
    console.error('Update member error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
