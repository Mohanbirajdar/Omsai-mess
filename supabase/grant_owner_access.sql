-- =====================================================
-- Grant Full Owner Access to Usha Pawar
-- Mess: OM SAI BHOJNALAYA
-- Email: usha011993@gmail.com
-- =====================================================

-- Step 1: Find or Create User Account for Usha Pawar
-- Run this in Supabase SQL Editor

-- First, check if user exists
SELECT id, email, raw_user_meta_data->>'full_name' as name, raw_user_meta_data->>'role' as role
FROM auth.users
WHERE email = 'usha011993@gmail.com';

-- If user doesn't exist, they need to sign up first through the app
-- If user exists, note their ID and continue with steps below

-- =====================================================
-- Step 2: Update User to Owner Role with Full Access
-- Replace 'USER_ID_HERE' with actual user ID from Step 1
-- =====================================================

-- Update auth.users metadata to set as owner
UPDATE auth.users
SET 
  raw_user_meta_data = jsonb_set(
    jsonb_set(
      jsonb_set(
        COALESCE(raw_user_meta_data, '{}'::jsonb),
        '{role}', 
        '"admin"'
      ),
      '{full_name}', 
      '"Usha Pawar"'
    ),
    '{is_owner}',
    'true'
  ),
  updated_at = NOW()
WHERE email = 'usha011993@gmail.com';

-- =====================================================
-- Step 3: Update users table with owner privileges
-- =====================================================

-- Update or Insert into users table
INSERT INTO public.users (
  id,
  email,
  full_name,
  role,
  is_owner,
  is_active,
  created_at,
  updated_at
)
SELECT 
  id,
  email,
  'Usha Pawar',
  'admin',
  true,
  true,
  NOW(),
  NOW()
FROM auth.users
WHERE email = 'usha011993@gmail.com'
ON CONFLICT (id) 
DO UPDATE SET
  full_name = 'Usha Pawar',
  role = 'admin',
  is_owner = true,
  is_active = true,
  updated_at = NOW();

-- =====================================================
-- Step 4: Ensure user is assigned to OM SAI BHOJNALAYA mess
-- =====================================================

-- Get the mess_id for OM SAI BHOJNALAYA
DO $$
DECLARE
  v_user_id UUID;
  v_mess_id UUID;
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'usha011993@gmail.com';

  -- Get or create mess
  SELECT id INTO v_mess_id
  FROM public.messes
  WHERE name = 'ओम साई भोजनालय'
  LIMIT 1;

  -- If mess doesn't exist, create it
  IF v_mess_id IS NULL THEN
    INSERT INTO public.messes (
      name,
      description,
      admin_id,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      'ओम साई भोजनालय',
      'Om Sai Bhojnalay - Premium Mess Service in Chhatrapati Sambhajinagar',
      v_user_id,
      true,
      NOW(),
      NOW()
    )
    RETURNING id INTO v_mess_id;
  END IF;

  -- Update user's mess_id
  UPDATE public.users
  SET mess_id = v_mess_id,
      updated_at = NOW()
  WHERE id = v_user_id;

  RAISE NOTICE 'User % assigned to mess % as owner', v_user_id, v_mess_id;
END $$;

-- =====================================================
-- Step 5: Grant Explicit Database Permissions
-- =====================================================

-- Create policy to allow owner full access to all tables
-- This ensures RLS policies allow the owner

-- For users table
DROP POLICY IF EXISTS owner_full_access_users ON public.users;
CREATE POLICY owner_full_access_users ON public.users
FOR ALL
TO authenticated
USING (
  role = 'admin' AND is_owner = true
)
WITH CHECK (
  role = 'admin' AND is_owner = true
);

-- For mess_members table
DROP POLICY IF EXISTS owner_full_access_members ON public.mess_members;
CREATE POLICY owner_full_access_members ON public.mess_members
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
);

-- For payments table
DROP POLICY IF EXISTS owner_full_access_payments ON public.payments;
CREATE POLICY owner_full_access_payments ON public.payments
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
);

-- For subscription_requests table
DROP POLICY IF EXISTS owner_full_access_subscription_requests ON public.subscription_requests;
CREATE POLICY owner_full_access_subscription_requests ON public.subscription_requests
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
);

-- For membership_requests table
DROP POLICY IF EXISTS owner_full_access_membership_requests ON public.membership_requests;
CREATE POLICY owner_full_access_membership_requests ON public.membership_requests
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
);

-- For messes table
DROP POLICY IF EXISTS owner_full_access_messes ON public.messes;
CREATE POLICY owner_full_access_messes ON public.messes
FOR ALL
TO authenticated
USING (
  admin_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
)
WITH CHECK (
  admin_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
    AND users.is_owner = true
  )
);

-- =====================================================
-- Step 6: Verify Owner Access
-- =====================================================

-- Run these queries to verify the setup
SELECT 
  u.id,
  u.email,
  u.full_name,
  u.role,
  u.is_owner,
  u.mess_id,
  m.name as mess_name
FROM public.users u
LEFT JOIN public.messes m ON u.mess_id = m.id
WHERE u.email = 'usha011993@gmail.com';

-- Check RLS policies
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd
FROM pg_policies
WHERE policyname LIKE 'owner_full_access%'
ORDER BY tablename, policyname;

-- =====================================================
-- SUMMARY OF PERMISSIONS GRANTED
-- =====================================================

/*
✅ FULL ACCESS GRANTED TO: Usha Pawar (usha011993@gmail.com)

PERMISSIONS:
- ✅ READ   - Can view all records in all tables
- ✅ WRITE  - Can create new records in all tables
- ✅ UPDATE - Can modify all records in all tables
- ✅ DELETE - Can remove records from all tables

TABLES WITH FULL ACCESS:
- users
- mess_members
- payments
- subscription_requests
- membership_requests
- messes

ROLE: Admin (Owner)
MESS: ओम साई भोजनालय (OM SAI BHOJNALAYA)
STATUS: Active
OWNER FLAG: true

NOTES:
1. Owner has highest privileges in the system
2. Can manage all aspects of the mess
3. Can add/remove other admins (sub-admins)
4. Full control over member subscriptions and payments
5. Access to all analytics and reports
*/

-- =====================================================
-- ROLLBACK (if needed)
-- =====================================================

-- Uncomment and run this section to remove owner privileges

/*
UPDATE auth.users
SET raw_user_meta_data = raw_user_meta_data - 'is_owner'
WHERE email = 'usha011993@gmail.com';

UPDATE public.users
SET is_owner = false,
    role = 'user'
WHERE email = 'usha011993@gmail.com';
*/
