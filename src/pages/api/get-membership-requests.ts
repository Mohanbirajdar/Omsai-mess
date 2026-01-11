import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('📋 Fetching membership requests...');
    console.log('Filter status:', req.query.status);
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { status } = req.query;

    let query = supabase
      .from('membership_requests')
      .select('*')
      .order('requested_at', { ascending: false });

    if (status && status !== 'all') {
      console.log('Filtering by status:', status);
      query = query.eq('status', status);
    }

    const { data: requests, error } = await query;

    if (error) {
      console.error('❌ Error fetching membership requests:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return res.status(500).json({ 
        error: 'Failed to fetch membership requests', 
        details: error.message,
        hint: error.hint || 'Check if membership_requests table exists'
      });
    }

    console.log('✅ Found requests:', requests?.length || 0);
    if (requests && requests.length > 0) {
      console.log('Sample request:', requests[0]);
    }

    return res.status(200).json({ requests: requests || [], count: requests?.length || 0 });

  } catch (error: any) {
    console.error('Error in get-membership-requests:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
