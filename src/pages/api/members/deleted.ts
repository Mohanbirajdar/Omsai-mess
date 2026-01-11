import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user is admin
    const userRole = user.user_metadata?.role;
    if (userRole !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get user's mess_id
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('mess_id')
      .eq('id', user.id)
      .single();

    if (userError || !userData?.mess_id) {
      return res.status(404).json({ error: 'Mess not found for user' });
    }

    const messId = userData.mess_id;

    // Fetch deleted members (where deleted_at is not null)
    const { data: members, error: membersError } = await supabase
      .from('mess_members')
      .select(`
        id,
        user_id,
        joining_date,
        expiry_date,
        status,
        subscription_type,
        payment_status,
        last_payment_date,
        amount_paid,
        advance_payment,
        total_amount_due,
        remaining_amount,
        deleted_at,
        users!inner (
          id,
          name,
          email,
          phone,
          parent_mobile,
          photo_url
        )
      `)
      .eq('mess_id', messId)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });

    if (membersError) {
      console.error('Error fetching deleted members:', membersError);
      return res.status(500).json({ error: 'Failed to fetch deleted members' });
    }

    // Transform data to match frontend interface
    const transformedMembers = (members || []).map((m: any) => ({
      id: m.id,
      userId: m.user_id,
      name: m.users.name || 'Unknown',
      email: m.users.email,
      phone: m.users.phone,
      parent_mobile: m.users.parent_mobile,
      photo_url: m.users.photo_url,
      joinDate: m.joining_date,
      expiryDate: m.expiry_date,
      status: m.status,
      plan: m.subscription_type,
      paymentStatus: m.payment_status,
      lastPayment: m.last_payment_date,
      amount: m.amount_paid,
      advancePayment: m.advance_payment,
      totalAmountDue: m.total_amount_due,
      remainingAmount: m.remaining_amount,
      deleted_at: m.deleted_at
    }));

    return res.status(200).json({ success: true, members: transformedMembers });
  } catch (error) {
    console.error('Error in deleted members API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
