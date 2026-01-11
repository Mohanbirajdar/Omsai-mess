-- COMPREHENSIVE FIX: Grant Usha Pawar full owner access
-- Run this script in Supabase SQL Editor

DO $$
DECLARE
    user_uuid UUID;
    user_mess_id UUID;
    current_role TEXT;
    current_sub_role TEXT;
BEGIN
    -- Step 1: Find user
    SELECT id INTO user_uuid
    FROM auth.users
    WHERE email = 'usha011993@gmail.com';
    
    IF user_uuid IS NULL THEN
        RAISE EXCEPTION 'User usha011993@gmail.com not found';
    END IF;
    
    RAISE NOTICE '✓ Found user: %', user_uuid;
    
    -- Step 2: Check current role
    SELECT role, sub_role INTO current_role, current_sub_role
    FROM public.users
    WHERE id = user_uuid;
    
    RAISE NOTICE 'Current role: %, sub_role: %', current_role, current_sub_role;
    
    -- Step 3: Update public.users table
    UPDATE public.users
    SET 
        role = 'admin',
        sub_role = 'owner',
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE '✓ Updated public.users: role=admin, sub_role=owner';
    
    -- Step 4: Get mess_id
    SELECT mess_id INTO user_mess_id
    FROM public.users
    WHERE id = user_uuid;
    
    IF user_mess_id IS NULL THEN
        RAISE NOTICE '⚠ No mess assigned to user';
    ELSE
        RAISE NOTICE '✓ User has mess_id: %', user_mess_id;
        
        -- Make sure user is admin of their mess
        UPDATE public.messes
        SET admin_id = user_uuid, updated_at = NOW()
        WHERE id = user_mess_id;
        
        RAISE NOTICE '✓ Set as mess admin';
    END IF;
    
    -- Step 5: CRITICAL - Update auth.users raw_user_meta_data
    UPDATE auth.users
    SET 
        raw_user_meta_data = jsonb_build_object(
            'role', 'admin',
            'sub_role', 'owner'
        ) || COALESCE(raw_user_meta_data - 'role' - 'sub_role', '{}'::jsonb),
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE '✓ Updated auth.users metadata with owner privileges';
    
    -- Step 6: Verify the update
    PERFORM id FROM auth.users 
    WHERE id = user_uuid 
    AND raw_user_meta_data->>'role' = 'admin' 
    AND raw_user_meta_data->>'sub_role' = 'owner';
    
    IF FOUND THEN
        RAISE NOTICE '✅ SUCCESS: Owner privileges confirmed in auth.users';
    ELSE
        RAISE WARNING '⚠ WARNING: Metadata may not be updated correctly';
    END IF;
    
    RAISE NOTICE '=================================';
    RAISE NOTICE '✅ USHA PAWAR OWNER ACCESS GRANTED';
    RAISE NOTICE '=================================';
    RAISE NOTICE 'Next steps:';
    RAISE NOTICE '1. Usha must LOG OUT completely';
    RAISE NOTICE '2. Log back in with: usha011993@gmail.com';
    RAISE NOTICE '3. Go to Dashboard';
    RAISE NOTICE '4. Click "Manage Members"';
    RAISE NOTICE '5. She will see "Add New Member" option';
    
END $$;

-- Final verification query
SELECT 
    '=== FINAL STATUS ===' as status,
    u.name,
    au.email,
    u.role as db_role,
    u.sub_role as db_sub_role,
    au.raw_user_meta_data->>'role' as auth_role,
    au.raw_user_meta_data->>'sub_role' as auth_sub_role,
    CASE 
        WHEN u.role = 'admin' 
        AND u.sub_role = 'owner' 
        AND au.raw_user_meta_data->>'role' = 'admin'
        AND au.raw_user_meta_data->>'sub_role' = 'owner'
        THEN '✅✅✅ FULL OWNER ACCESS - READY TO USE'
        ELSE '❌ ACCESS NOT PROPERLY CONFIGURED'
    END as final_status
FROM public.users u
JOIN auth.users au ON u.id = au.id
WHERE au.email = 'usha011993@gmail.com';
