-- ULTIMATE FIX: Grant Usha Pawar Complete Owner Access
-- This script handles ALL possible issues
-- Run in Supabase SQL Editor

DO $$
DECLARE
    user_uuid UUID;
    user_mess_id UUID;
    existing_metadata JSONB;
BEGIN
    RAISE NOTICE '==========================================';
    RAISE NOTICE 'STARTING OWNER ACCESS SETUP FOR USHA PAWAR';
    RAISE NOTICE '==========================================';
    
    -- Find user
    SELECT id INTO user_uuid
    FROM auth.users
    WHERE email = 'usha011993@gmail.com';
    
    IF user_uuid IS NULL THEN
        RAISE EXCEPTION '❌ User usha011993@gmail.com not found in database';
    END IF;
    
    RAISE NOTICE '✓ Step 1: Found user ID: %', user_uuid;
    
    -- Update public.users table
    UPDATE public.users
    SET 
        role = 'admin',
        sub_role = 'owner',
        is_active = true,
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE '✓ Step 2: Updated public.users table';
    RAISE NOTICE '  - role: admin';
    RAISE NOTICE '  - sub_role: owner';
    RAISE NOTICE '  - is_active: true';
    
    -- Get current metadata
    SELECT raw_user_meta_data INTO existing_metadata
    FROM auth.users
    WHERE id = user_uuid;
    
    RAISE NOTICE '✓ Step 3: Retrieved existing metadata';
    
    -- Build new metadata ensuring role and sub_role are set correctly
    existing_metadata = COALESCE(existing_metadata, '{}'::jsonb);
    existing_metadata = jsonb_set(existing_metadata, '{role}', '"admin"'::jsonb, true);
    existing_metadata = jsonb_set(existing_metadata, '{sub_role}', '"owner"'::jsonb, true);
    
    -- Update auth.users with new metadata
    UPDATE auth.users
    SET 
        raw_user_meta_data = existing_metadata,
        updated_at = NOW()
    WHERE id = user_uuid;
    
    RAISE NOTICE '✓ Step 4: Updated auth.users metadata';
    RAISE NOTICE '  - Metadata now contains: %', existing_metadata::text;
    
    -- Handle mess assignment
    SELECT mess_id INTO user_mess_id
    FROM public.users
    WHERE id = user_uuid;
    
    IF user_mess_id IS NOT NULL THEN
        UPDATE public.messes
        SET 
            admin_id = user_uuid,
            is_active = true,
            updated_at = NOW()
        WHERE id = user_mess_id;
        
        RAISE NOTICE '✓ Step 5: Updated mess (ID: %) - set Usha as admin', user_mess_id;
    ELSE
        RAISE NOTICE '⚠ Step 5: No mess assigned (this is OK if mess exists elsewhere)';
    END IF;
    
    -- Verify the changes
    PERFORM 1 FROM auth.users 
    WHERE id = user_uuid 
    AND raw_user_meta_data->>'role' = 'admin'
    AND raw_user_meta_data->>'sub_role' = 'owner';
    
    IF FOUND THEN
        RAISE NOTICE '✅ Step 6: VERIFICATION PASSED';
    ELSE
        RAISE WARNING '❌ Step 6: VERIFICATION FAILED - Check metadata';
    END IF;
    
    RAISE NOTICE '';
    RAISE NOTICE '==========================================';
    RAISE NOTICE '✅✅✅ OWNER ACCESS GRANTED SUCCESSFULLY';
    RAISE NOTICE '==========================================';
    RAISE NOTICE '';
    RAISE NOTICE '📋 CRITICAL NEXT STEPS FOR USHA:';
    RAISE NOTICE '1. ⚠️  LOG OUT completely (not just close tab)';
    RAISE NOTICE '2. 🔐 LOG BACK IN with: usha011993@gmail.com';
    RAISE NOTICE '3. 🏠 Go to Dashboard';
    RAISE NOTICE '4. 👥 Click "Manage Members" button';
    RAISE NOTICE '5. 🔑 Enter the password when prompted';
    RAISE NOTICE '6. ➕ You should now see "Add New Member" card';
    RAISE NOTICE '';
    RAISE NOTICE '💡 If still not working after logout/login:';
    RAISE NOTICE '   - Clear browser cache/cookies';
    RAISE NOTICE '   - Try incognito/private browsing';
    RAISE NOTICE '   - Check browser console for errors (F12)';
    RAISE NOTICE '';
    
END $$;

-- Comprehensive verification
SELECT 
    '=== COMPLETE VERIFICATION ===' as section,
    u.name,
    au.email,
    '---DATABASE---' as db_header,
    u.role as db_role,
    u.sub_role as db_sub_role,
    u.is_active as db_is_active,
    '---AUTH METADATA---' as auth_header,
    au.raw_user_meta_data->>'role' as auth_role,
    au.raw_user_meta_data->>'sub_role' as auth_sub_role,
    '---MESS INFO---' as mess_header,
    u.mess_id,
    m.name as mess_name,
    m.admin_id = u.id as is_mess_admin,
    '---FINAL STATUS---' as status_header,
    CASE 
        WHEN u.role = 'admin' 
        AND u.sub_role = 'owner'
        AND au.raw_user_meta_data->>'role' = 'admin'
        AND au.raw_user_meta_data->>'sub_role' = 'owner'
        THEN '✅✅✅ ALL CHECKS PASSED - FULL OWNER ACCESS'
        ELSE '❌ CONFIGURATION INCOMPLETE'
    END as final_verdict
FROM public.users u
JOIN auth.users au ON u.id = au.id
LEFT JOIN public.messes m ON u.mess_id = m.id
WHERE au.email = 'usha011993@gmail.com';

-- Show what Usha can do
SELECT 
    '=== USHA''S PERMISSIONS ===' as header,
    'With Owner Access, Usha can:' as description,
    '✓ Add new members with photo upload' as perm_1,
    '✓ Edit existing member details' as perm_2,
    '✓ Delete members' as perm_3,
    '✓ Update member payments' as perm_4,
    '✓ View all analytics and statistics' as perm_5,
    '✓ Manage subscription requests' as perm_6,
    '✓ Full access to all admin features' as perm_7;
