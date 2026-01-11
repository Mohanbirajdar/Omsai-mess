import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { full_name, email, phone, parent_mobile, gender, membership_type, joining_date, password, avatar_url } = req.body;

    console.log('Received request body:', { full_name, email, phone, parent_mobile, gender, membership_type, joining_date, avatar_url });
    console.log('Avatar URL received:', avatar_url);

    if (!full_name || !email || !password) {
      console.log('Missing required fields');
      return res.status(400).json({ error: 'Missing required fields: full_name, email, and password are required' });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check if email already exists in users table
    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .maybeSingle();

    if (userCheckError) {
      console.error('Error checking existing user:', userCheckError);
    }

    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Check if email already has a pending request
    const { data: existingRequest, error: requestCheckError } = await supabase
      .from('membership_requests')
      .select('email')
      .eq('email', email)
      .eq('status', 'pending')
      .maybeSingle();

    if (requestCheckError) {
      console.error('Error checking existing request:', requestCheckError);
      // If table doesn't exist, provide helpful error
      if (requestCheckError.message?.includes('relation') || requestCheckError.code === '42P01') {
        return res.status(500).json({ 
          error: 'Database table not set up. Please run the membership_requests table migration in Supabase.' 
        });
      }
    }

    if (existingRequest) {
      return res.status(400).json({ error: 'Membership request already pending for this email' });
    }

    // Create membership request (avatar_url will be added later if photo exists)
    const insertData = {
      full_name,
      email,
      phone: phone || null,
      parent_mobile: parent_mobile || null,
      gender: gender || 'male', // Default to male if not provided
      membership_type: membership_type || 'both', // Default to both meals if not provided
      joining_date: joining_date || new Date().toISOString().split('T')[0],
      password_hash: password, // Store temporarily for admin approval
      status: 'pending'
    };
    console.log('Inserting membership request with data:', JSON.stringify(insertData, null, 2));
    
    const { data: request, error: requestError } = await supabase
      .from('membership_requests')
      .insert(insertData)
      .select()
      .single();

    if (requestError) {
      console.error('Error creating membership request:', requestError);
      return res.status(500).json({ 
        error: 'Failed to create membership request',
        details: requestError.message 
      });
    }

    console.log('Membership request created successfully:', request.id);
    console.log('Stored avatar_url:', request.avatar_url);

    return res.status(200).json({ 
      success: true, 
      message: 'Membership request submitted successfully. Please wait for admin approval.',
      request_id: request.id
    });

  } catch (error: any) {
    console.error('Error in create-membership-request:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
