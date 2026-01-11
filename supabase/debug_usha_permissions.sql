-- DEBUG: Check what the application sees for Usha
-- Run this to see exactly what data is in the database

-- 1. Raw auth.users data
SELECT 
    'AUTH.USERS RAW DATA' as section,
    email,
    raw_user_meta_data,
    raw_app_meta_data,
    created_at,
    updated_at,
    last_sign_in_at
FROM auth.users
WHERE email = 'usha011993@gmail.com';

-- 2. Raw public.users data
SELECT 
    'PUBLIC.USERS RAW DATA' as section,
    id,
    name,
    mobile_number,
    role,
    sub_role,
    mess_id,
    is_active,
    created_at,
    updated_at
FROM public.users
WHERE id IN (SELECT id FROM auth.users WHERE email = 'usha011993@gmail.com');

-- 3. Extract specific metadata fields
SELECT 
    'METADATA FIELDS' as section,
    email,
    raw_user_meta_data ? 'role' as has_role_key,
    raw_user_meta_data ? 'sub_role' as has_sub_role_key,
    raw_user_meta_data->>'role' as role_value,
    raw_user_meta_data->>'sub_role' as sub_role_value,
    jsonb_typeof(raw_user_meta_data->'role') as role_type,
    jsonb_typeof(raw_user_meta_data->'sub_role') as sub_role_type
FROM auth.users
WHERE email = 'usha011993@gmail.com';

-- 4. Check isOwner condition
SELECT 
    'IS OWNER CHECK' as section,
    email,
    raw_user_meta_data->>'role' as metadata_role,
    raw_user_meta_data->>'sub_role' as metadata_sub_role,
    CASE 
        WHEN raw_user_meta_data->>'role' = 'admin' 
        AND (raw_user_meta_data->>'sub_role' = 'owner' OR raw_user_meta_data->>'sub_role' IS NULL)
        THEN '✅ IS OWNER (should see Add Member)'
        ELSE '❌ NOT OWNER (will not see Add Member)'
    END as owner_status
FROM auth.users
WHERE email = 'usha011993@gmail.com';
