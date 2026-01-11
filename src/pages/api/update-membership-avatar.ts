import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { request_id, avatar_url } = req.body;

    console.log('Updating membership request avatar:', { request_id, avatar_url });

    if (!request_id || !avatar_url) {
      return res.status(400).json({ error: 'Missing required fields: request_id and avatar_url' });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Update the membership request with avatar_url
    const { data, error } = await supabase
      .from('membership_requests')
      .update({ avatar_url })
      .eq('id', request_id)
      .select()
      .single();

    if (error) {
      console.error('Error updating avatar_url:', error);
      return res.status(500).json({ 
        error: 'Failed to update avatar',
        details: error.message 
      });
    }

    console.log('✓ Avatar URL updated successfully:', data.avatar_url);

    return res.status(200).json({ 
      success: true, 
      message: 'Avatar URL updated successfully',
      avatar_url: data.avatar_url
    });

  } catch (error: any) {
    console.error('Error in update-membership-avatar:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
