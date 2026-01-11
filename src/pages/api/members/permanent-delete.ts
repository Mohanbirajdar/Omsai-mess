import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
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

    // Check if user is owner admin
    const userRole = user.user_metadata?.role;
    const subRole = user.user_metadata?.sub_role;
    const isOwner = userRole === 'admin' && (!subRole || subRole === 'owner');

    if (!isOwner) {
      return res.status(403).json({ error: 'Only owner can permanently delete members' });
    }

    const { memberId } = req.body;

    if (!memberId) {
      return res.status(400).json({ error: 'Member ID is required' });
    }

    // Permanently delete from database
    const { error: deleteError } = await supabase
      .from('mess_members')
      .delete()
      .eq('id', memberId);

    if (deleteError) {
      console.error('Error permanently deleting member:', deleteError);
      return res.status(500).json({ error: 'Failed to permanently delete member' });
    }

    return res.status(200).json({ success: true, message: 'Member permanently deleted' });
  } catch (error) {
    console.error('Error in permanent-delete API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
