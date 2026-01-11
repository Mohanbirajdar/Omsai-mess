import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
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
      return res.status(403).json({ error: 'Only owner can manage plans' });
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

    // GET - Fetch all plans
    if (req.method === 'GET') {
      const { data: mess, error: messError } = await supabase
        .from('messes')
        .select('pricing')
        .eq('id', messId)
        .single();

      if (messError) {
        return res.status(500).json({ error: 'Failed to fetch plans' });
      }

      // Convert pricing JSONB to array format
      const pricing = mess.pricing || {};
      const plans = Object.keys(pricing).map((key) => ({
        id: key,
        name: formatPlanName(key),
        amount: pricing[key],
        description: getPlanDescription(key)
      }));

      return res.status(200).json({ success: true, plans });
    }

    // POST - Create new plan
    if (req.method === 'POST') {
      const { name, amount, description } = req.body;

      if (!name || !amount) {
        return res.status(400).json({ error: 'Name and amount are required' });
      }

      // Generate plan key from name (e.g., "Full Month" -> "full_month")
      const planKey = name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');

      // Get current pricing
      const { data: mess, error: messError } = await supabase
        .from('messes')
        .select('pricing')
        .eq('id', messId)
        .single();

      if (messError) {
        return res.status(500).json({ error: 'Failed to fetch current plans' });
      }

      const currentPricing = mess.pricing || {};
      currentPricing[planKey] = amount;

      // Update pricing
      const { error: updateError } = await supabase
        .from('messes')
        .update({ pricing: currentPricing })
        .eq('id', messId);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to create plan' });
      }

      return res.status(200).json({ 
        success: true, 
        message: 'Plan created successfully',
        plan: { id: planKey, name, amount, description }
      });
    }

    // PUT - Update existing plan
    if (req.method === 'PUT') {
      const { id, name, amount, description } = req.body;

      if (!id || !name || !amount) {
        return res.status(400).json({ error: 'ID, name, and amount are required' });
      }

      // Get current pricing
      const { data: mess, error: messError } = await supabase
        .from('messes')
        .select('pricing')
        .eq('id', messId)
        .single();

      if (messError) {
        return res.status(500).json({ error: 'Failed to fetch current plans' });
      }

      const currentPricing = mess.pricing || {};
      
      // Update the plan amount
      currentPricing[id] = amount;

      // Update pricing
      const { error: updateError } = await supabase
        .from('messes')
        .update({ pricing: currentPricing })
        .eq('id', messId);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to update plan' });
      }

      return res.status(200).json({ 
        success: true, 
        message: 'Plan updated successfully',
        plan: { id, name, amount, description }
      });
    }

    // DELETE - Delete plan
    if (req.method === 'DELETE') {
      const { id } = req.body;

      if (!id) {
        return res.status(400).json({ error: 'Plan ID is required' });
      }

      // Get current pricing
      const { data: mess, error: messError } = await supabase
        .from('messes')
        .select('pricing')
        .eq('id', messId)
        .single();

      if (messError) {
        return res.status(500).json({ error: 'Failed to fetch current plans' });
      }

      const currentPricing = mess.pricing || {};
      delete currentPricing[id];

      // Update pricing
      const { error: updateError } = await supabase
        .from('messes')
        .update({ pricing: currentPricing })
        .eq('id', messId);

      if (updateError) {
        return res.status(500).json({ error: 'Failed to delete plan' });
      }

      return res.status(200).json({ 
        success: true, 
        message: 'Plan deleted successfully'
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Error in plans API:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

// Helper functions
function formatPlanName(key: string): string {
  const names: Record<string, string> = {
    'full_month': 'Full Month',
    'half_month': '👧 Full Month (Girls Only)',
    'single_time': 'Single Time',
    'double_time': 'Double Time',
    'single_morning': 'Single Morning',
    'single_evening': 'Single Evening'
  };
  return names[key] || key.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

function getPlanDescription(key: string): string {
  const descriptions: Record<string, string> = {
    'full_month': 'Lunch + Dinner for 30 days',
    'half_month': 'Full month plan for girls',
    'single_time': 'Lunch OR Dinner',
    'double_time': 'Breakfast + Dinner',
    'single_morning': 'Morning meals only',
    'single_evening': 'Evening meals only'
  };
  return descriptions[key] || '';
}
