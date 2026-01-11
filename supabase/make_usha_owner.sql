-- SQL script to give Usha Pawar (usha011993@gmail.com) full owner access
-- Run this in Supabase SQL Editor
-- This will give Usha the same permissions as an owner WITHOUT changing her to admin role

-- Step 1: Find the user ID for the email
DO $$
DECLARE
    user_uuid UUID;
    user_mess_id UUID;
BEGIN
    -- Get the user ID from auth.users
    SELECT id INTO user_uuid
    FROM auth.users
    WHERE email = 'usha011993@gmail.com';
    
    IF user_uuid IS NULL THEN
        RAISE EXCEPTION 'User with email usha011993@gmail.com not found in auth.users';
    END IF;
    
    RAISE NOTICE 'Found user ID: %', user_uuid;
    
    -- Step 2: Update user with owner privileges (keep as admin but set sub_role to owner)
    UPDATE public.users
    SET 
        role = 'admin',
        sub_role = 'owner',
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE 'Updated user with admin role and owner sub_role for full access';
    
    -- Step 3: Ensure user has mess access
    SELECT mess_id INTO user_mess_id
    FROM public.users
    WHERE id = user_uuid;
    
    IF user_mess_id IS NULL THEN
        RAISE EXCEPTION 'User does not have a mess assigned. Please assign a mess first.';
    END IF;
    
    -- Make sure this user is set as the admin of their mess
    UPDATE public.messes
    SET 
        admin_id = user_uuid,
        updated_at = NOW()
    WHERE id = user_mess_id;
    
    RAISE NOTICE 'Set user as admin of mess ID: %', user_mess_id;
    
    -- Step 4: CRITICAL - Update auth.users metadata to reflect owner privileges
    UPDATE auth.users
    SET 
        raw_user_meta_data = jsonb_set(
            jsonb_set(
                COALESCE(raw_user_meta_data, '{}'::jsonb),
                '{role}',
                '"admin"'::jsonb
            ),
            '{sub_role}',
            '"owner"'::jsonb
        ),
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE 'Updated auth.users metadata - OWNER PRIVILEGES GRANTED';
    
    -- Step 5: Force refresh user session by updating the updated_at timestamp
    UPDATE auth.users
    SET updated_at = NOW()
    WHERE id = user_uuid;
    
    -- Step 6: Display final status
    RAISE NOTICE '=== UPDATE COMPLETE ===';
    RAISE NOTICE 'User: Usha Pawar (usha011993@gmail.com)';
    RAISE NOTICE 'User ID: %', user_uuid;
    RAISE NOTICE 'Role: ADMIN with OWNER privileges (full access)';
    RAISE NOTICE 'Mess ID: %', user_mess_id;
    RAISE NOTICE 'Can now: Add/Edit/Delete members, Full access to all features';
    
END $$;

-- VERIFICATION: Check Usha's current status
SELECT 
    '=== USHA PAWAR OWNER STATUS ===' as status,
    u.id as user_id,
    u.name,
    au.email,
    u.role as public_role,
    u.sub_role as public_sub_role,
    au.raw_user_meta_data->>'role' as auth_role,
    au.raw_user_meta_data->>'sub_role' as auth_sub_role,
    CASE 
        WHEN u.role = 'admin' AND u.sub_role = 'owner' AND au.raw_user_meta_data->>'sub_role' = 'owner' 
        THEN '✅ FULL OWNER ACCESS GRANTED'
        ELSE '❌ OWNER ACCESS NOT CONFIGURED'
    END as access_status,
    u.mess_id,
    m.name as mess_name,
    CASE WHEN m.admin_id = u.id THEN '✅ IS MESS ADMIN' ELSE '❌ NOT MESS ADMIN' END as mess_admin_status
FROM public.users u
JOIN auth.users au ON u.id = au.id
LEFT JOIN public.messes m ON u.mess_id = m.id
WHERE au.email = 'usha011993@gmail.com';

-- Additional check: Show what permissions Usha should have
SELECT 
    '=== PERMISSIONS CHECK ===' as info,
    'Usha Pawar should now be able to:' as capabilities,
    '✓ Add new members' as perm1,
    '✓ Edit member details' as perm2,
    '✓ Delete members' as perm3,
    '✓ Update payments' as perm4,
    '✓ View analytics' as perm5,
    '✓ Full mess management' as perm6;
