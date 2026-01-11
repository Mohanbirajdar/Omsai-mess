-- Check Usha Pawar's current status and permissions

-- Check in public.users table
SELECT 
    'PUBLIC.USERS TABLE' as table_name,
    id,
    name,
    role,
    sub_role,
    mess_id,
    is_active
FROM public.users
WHERE id IN (SELECT id FROM auth.users WHERE email = 'usha011993@gmail.com');

-- Check in auth.users table
SELECT 
    'AUTH.USERS TABLE' as table_name,
    id,
    email,
    raw_user_meta_data,
    raw_user_meta_data->>'role' as metadata_role,
    raw_user_meta_data->>'sub_role' as metadata_sub_role
FROM auth.users
WHERE email = 'usha011993@gmail.com';

-- Check mess relationship
SELECT 
    'MESS RELATIONSHIP' as info,
    u.id as user_id,
    u.name as user_name,
    u.role as user_role,
    u.sub_role as user_sub_role,
    m.id as mess_id,
    m.name as mess_name,
    m.admin_id as mess_admin_id,
    CASE WHEN m.admin_id = u.id THEN 'YES - IS ADMIN' ELSE 'NO - NOT ADMIN' END as is_mess_admin
FROM public.users u
LEFT JOIN public.messes m ON u.mess_id = m.id
WHERE u.id IN (SELECT id FROM auth.users WHERE email = 'usha011993@gmail.com');
