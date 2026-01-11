import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { requestId, request_id, action } = req.body; // action: 'approve' or 'reject'
    const finalRequestId = requestId || request_id;

    console.log('📥 Approve/Reject request:', { finalRequestId, action });

    if (!finalRequestId || !action) {
      return res.status(400).json({ error: 'Missing required fields: requestId and action' });
    }

    const adminSupabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Get the membership request
    console.log('🔍 Fetching request:', finalRequestId);
    const { data: request, error: fetchError } = await adminSupabase
      .from('membership_requests')
      .select('*')
      .eq('id', finalRequestId)
      .single();

    if (fetchError) {
      console.error('❌ Error fetching request:', fetchError);
      return res.status(404).json({ error: 'Membership request not found: ' + fetchError.message });
    }

    if (!request) {
      return res.status(404).json({ error: 'Membership request not found' });
    }

    console.log('✅ Request found:', request.email, 'Status:', request.status);

    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request already processed' });
    }

    if (action === 'reject') {
      console.log('🚫 Rejecting request...');
      // Update request status to rejected
      const { error: updateError } = await adminSupabase
        .from('membership_requests')
        .update({ 
          status: 'rejected',
          processed_at: new Date().toISOString()
        })
        .eq('id', finalRequestId);

      if (updateError) {
        console.error('❌ Failed to update reject status:', updateError);
        return res.status(500).json({ error: 'Failed to reject request' });
      }

      console.log('✅ Request rejected successfully');
      return res.status(200).json({ success: true, message: 'Membership request rejected' });
    }

    // Approve: Create auth user and profile
    console.log('✅ Approving request - Creating auth user...');
    const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
      email: request.email,
      password: request.password_hash,
      email_confirm: true,
      user_metadata: {
        full_name: request.full_name,
        role: 'user',
        phone: request.phone,
        parent_mobile: request.parent_mobile,
        avatar: request.avatar_url,
        language: 'mr'
      }
    });

    if (authError) {
      console.error('❌ Error creating auth user:', authError);
      return res.status(500).json({ error: 'Failed to create user account: ' + authError.message });
    }

    if (!authData.user) {
      console.error('❌ No user data returned');
      return res.status(500).json({ error: 'Failed to create user account: No user data' });
    }

    console.log('✅ Auth user created:', authData.user.id);

    // Get the default mess (first mess in the system)
    console.log('🔍 Finding default mess...');
    const { data: mess, error: messError } = await adminSupabase
      .from('users')
      .select('mess_id')
      .eq('role', 'admin')
      .not('mess_id', 'is', null)
      .limit(1)
      .maybeSingle();

    const messId = mess?.mess_id || null;
    console.log('✅ Using mess_id:', messId || 'null');

    // Create user profile
    console.log('📝 Creating user profile...');
    const { error: profileError } = await adminSupabase
      .from('users')
      .insert({
        id: authData.user.id,
        name: request.full_name,
        mobile_number: request.phone || request.email,
        parent_mobile: request.parent_mobile,
        role: 'user',
        mess_id: messId,
        is_active: true,
        created_at: new Date().toISOString()
      });

    if (profileError) {
      console.error('❌ Error creating user profile:', profileError);
      // Rollback: delete auth user
      console.log('🔄 Rolling back - deleting auth user...');
      await adminSupabase.auth.admin.deleteUser(authData.user.id);
      return res.status(500).json({ error: 'Failed to create user profile: ' + profileError.message });
    }

    console.log('✅ User profile created successfully');

    // Create mess_members entry so user shows up in members list
    console.log('📝 Creating mess_members entry...');
    
    // Calculate expiry date (30 days from joining date or today)
    const joiningDate = request.joining_date || new Date().toISOString().split('T')[0];
    const expiryDate = new Date(joiningDate);
    expiryDate.setDate(expiryDate.getDate() + 30);
    
    const { error: memberError } = await adminSupabase
      .from('mess_members')
      .insert({
        user_id: authData.user.id,
        mess_id: messId,
        subscription_type: 'double_time', // Default plan
        payment_status: 'due', // Member needs to pay
        joining_date: joiningDate,
        expiry_date: expiryDate.toISOString().split('T')[0],
        is_active: true,
        created_at: new Date().toISOString()
      });

    if (memberError) {
      console.error('⚠️ Error creating mess_members entry:', memberError);
      // Don't fail the whole operation, just log it
      // The user account is still created successfully
    } else {
      console.log('✅ Mess members entry created successfully');
    }

    // Update request status to approved
    console.log('📝 Updating request status to approved...');
    const { error: updateError } = await adminSupabase
      .from('membership_requests')
      .update({ 
        status: 'approved',
        processed_at: new Date().toISOString(),
        user_id: authData.user.id
      })
      .eq('id', finalRequestId);

    if (updateError) {
      console.error('⚠️ Error updating request status:', updateError);
    } else {
      console.log('✅ Request status updated to approved');
    }

    console.log('🎉 Membership approved successfully!');
    return res.status(200).json({ 
      success: true, 
      message: 'Membership approved successfully! User account created.',
      user_id: authData.user.id,
      email: request.email
    });

  } catch (error: any) {
    console.error('Error in approve-membership-request:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
