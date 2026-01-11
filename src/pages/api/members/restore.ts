import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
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
      return res.status(403).json({ error: 'Only owner can restore members' });
    }

    const { memberId } = req.body;

    if (!memberId) {
      return res.status(400).json({ error: 'Member ID is required' });
    }

    // Restore member - clear deleted_at timestamp
    const { error: updateError } = await supabase
      .from('mess_members')
      .update({ deleted_at: null })
      .eq('id', memberId);

    if (updateError) {
      console.error('Error restoring member:', updateError);
      return res.status(500).json({ error: 'Failed to restore member' });
    }

    return res.status(200).json({ success: true, message: 'Member restored successfully' });
  } catch (error) {
    console.error('Error in restore API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
