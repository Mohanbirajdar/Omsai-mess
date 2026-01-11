import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { full_name, email, phone, password, avatar_url, plan, join_date, admin_id } = req.body;

    console.log('Admin add member request:', { full_name, email, phone, plan, join_date, avatar_url });

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Missing required fields: full_name, email, and password are required' });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify admin exists and has permission
    if (admin_id) {
      const { data: adminData, error: adminError } = await supabase
        .from('users')
        .select('role, is_active')
        .eq('id', admin_id)
        .single();

      if (adminError || !adminData || adminData.role !== 'admin' || !adminData.is_active) {
        return res.status(403).json({ error: 'Unauthorized: Admin verification failed' });
      }
    }

    // Check if email already exists
    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Create auth user account
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email since admin is creating
      user_metadata: {
        full_name,
        role: 'user'
      }
    });

    if (authError) {
      console.error('Error creating auth user:', authError);
      return res.status(500).json({ 
        error: 'Failed to create user account',
        details: authError.message 
      });
    }

    const userId = authData.user.id;
    console.log('Auth user created:', userId);

    // Create user profile (avatar_url will be added later if provided)
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        full_name,
        phone: phone || null,
        role: 'user',
        is_active: true
      });

    if (profileError) {
      console.error('Error creating user profile:', profileError);
      // Try to clean up auth user if profile creation fails
      await supabase.auth.admin.deleteUser(userId);
      return res.status(500).json({ 
        error: 'Failed to create user profile',
        details: profileError.message 
      });
    }

    console.log('User profile created successfully');

    // If plan is provided, create membership
    if (plan && join_date) {
      const planPrices: Record<string, number> = {
        double_time: 2600,
        full_month: 2600,
        single_time: 1500,
        half_month: 1800
      };

      const amount = planPrices[plan] || 2600;
      
      // Calculate expiry date (30 days from join date)
      const joiningDate = new Date(join_date);
      const expiryDate = new Date(joiningDate);
      expiryDate.setDate(expiryDate.getDate() + 30);

      const { error: memberError } = await supabase
        .from('mess_members')
        .insert({
          user_id: userId,
          plan_type: plan,
          joining_date: join_date,
          expiry_date: expiryDate.toISOString().split('T')[0],
          payment_status: 'pending', // Admin can mark as paid separately
          total_amount: amount,
          advance_paid: 0,
          remaining_amount: amount,
          is_active: true
        });

      if (memberError) {
        console.error('Error creating membership:', memberError);
        // Don't fail the whole request if membership creation fails
        // User account is still created
      } else {
        console.log('Membership created successfully');
      }
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Member added successfully',
      user_id: userId
    });

  } catch (error: any) {
    console.error('Error in add-member:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
