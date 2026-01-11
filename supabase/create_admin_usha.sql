-- =====================================================
-- Create Admin Account for Usha Pawar
-- Email: usha011993@gmail.com
-- Password: usha@0693$*
-- Mess: ओम साई भोजनालय (OM SAI BHOJNALAYA)
-- =====================================================

-- IMPORTANT: This user must first sign up through the app at /signup
-- Then run this SQL to upgrade their account to admin

-- Step 1: Verify user exists in auth.users
SELECT 
    id,
    email,
    email_confirmed_at,
    created_at,
    raw_user_meta_data
FROM auth.users
WHERE email = 'usha011993@gmail.com';

-- If user doesn't exist, they need to sign up first at:
-- http://localhost:3000/signup
-- Use: Email: usha011993@gmail.com, Password: usha@0693$*

-- =====================================================
-- Step 2: Update user to Admin role
-- =====================================================

-- Update auth.users metadata
UPDATE auth.users
SET 
  raw_user_meta_data = jsonb_build_object(
    'name', 'Usha Pawar',
    'role', 'admin',
    'is_owner', true,
    'full_name', 'Usha Pawar',
    'mess_name', 'ओम साई भोजनालय'
  ),
  email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
  updated_at = NOW()
WHERE email = 'usha011993@gmail.com';

-- =====================================================
-- Step 3: Create or Update Mess
-- =====================================================

DO $$
DECLARE
  v_user_id UUID;
  v_mess_id UUID;
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id
  FROM auth.users
  WHERE email = 'usha011993@gmail.com';

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User usha011993@gmail.com not found. Please sign up first!';
  END IF;

  RAISE NOTICE 'Found user ID: %', v_user_id;

  -- Check if mess exists
  SELECT id INTO v_mess_id
  FROM public.messes
  WHERE name ILIKE '%ओम साई भोजनालय%' 
     OR name ILIKE '%Om Sai Bhojnalay%'
     OR admin_id = v_user_id
  LIMIT 1;

  -- Create or update mess
  IF v_mess_id IS NULL THEN
    INSERT INTO public.messes (
      name,
      description,
      admin_id,
      pricing,
      is_active,
      created_at,
      updated_at
    ) VALUES (
      'ओम साई भोजनालय',
      'Om Sai Bhojnalay - Authentic Home-Style Meals in Chhatrapati Sambhajinagar',
      v_user_id,
      jsonb_build_object(
        'full_month', 2600,
        'half_month', 1300,
        'single_time', 1500
      ),
      true,
      NOW(),
      NOW()
    )
    RETURNING id INTO v_mess_id;
    
    RAISE NOTICE '✅ Created new mess: ओम साई भोजनालय (ID: %)', v_mess_id;
  ELSE
    UPDATE public.messes
    SET 
      admin_id = v_user_id,
      name = 'ओम साई भोजनालय',
      is_active = true,
      pricing = jsonb_build_object(
        'full_month', 2600,
        'half_month', 1300,
        'single_time', 1500
      ),
      updated_at = NOW()
    WHERE id = v_mess_id;
    
    RAISE NOTICE '✅ Updated existing mess (ID: %)', v_mess_id;
  END IF;

  -- =====================================================
  -- Step 4: Create/Update User Record
  -- =====================================================
  
  INSERT INTO public.users (
    id,
    name,
    email,
    mobile_number,
    parent_mobile,
    photo_url,
    role,
    is_active,
    mess_id,
    sub_role,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    'Usha Pawar',
    'usha011993@gmail.com',
    '9999999999', -- Default mobile number, can be updated later
    NULL,
    NULL,
    'admin',
    true,
    v_mess_id,
    'owner',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) 
  DO UPDATE SET
    name = 'Usha Pawar',
    email = 'usha011993@gmail.com',
    role = 'admin',
    is_active = true,
    mess_id = v_mess_id,
    sub_role = 'owner',
    updated_at = NOW();

  RAISE NOTICE '✅ User record created/updated';

  -- =====================================================
  -- Step 5: Create mess_admins Entry
  -- =====================================================
  
  INSERT INTO public.mess_admins (
    id,
    user_id,
    mess_id,
    assigned_by,
    is_active,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    v_user_id,
    v_mess_id,
    v_user_id,
    true,
    NOW(),
    NOW()
  )
  ON CONFLICT (user_id, mess_id) 
  DO UPDATE SET
    is_active = true,
    assigned_by = v_user_id,
    updated_at = NOW();

  RAISE NOTICE '✅ Admin privileges granted';
  RAISE NOTICE '==================================================';
  RAISE NOTICE '🎉 Admin account setup COMPLETE!';
  RAISE NOTICE 'Email: usha011993@gmail.com';
  RAISE NOTICE 'Password: usha@0693$*';
  RAISE NOTICE 'Mess: ओम साई भोजनालय (ID: %)', v_mess_id;
  RAISE NOTICE 'Login at: http://localhost:3000/login';
  RAISE NOTICE '==================================================';
END $$;

-- =====================================================
-- Step 6: Verify Setup
-- =====================================================

-- Check user account
SELECT 
  '✅ User Account' as check_type,
  u.id,
  u.email,
  u.name,
  u.role,
  u.is_active,
  au.email_confirmed_at,
  au.raw_user_meta_data->>'role' as auth_role,
  au.raw_user_meta_data->>'is_owner' as is_owner
FROM public.users u
JOIN auth.users au ON u.id = au.id
WHERE u.email = 'usha011993@gmail.com';

-- Check mess configuration
SELECT 
  '✅ Mess Configuration' as check_type,
  m.id,
  m.name,
  m.admin_id,
  m.pricing,
  m.is_active,
  u.name as owner_name
FROM public.messes m
JOIN public.users u ON m.admin_id = u.id
WHERE m.name ILIKE '%ओम साई%';

-- Check admin privileges
SELECT 
  '✅ Admin Privileges' as check_type,
  ma.id,
  ma.user_id,
  u.name as admin_name,
  ma.mess_id,
  m.name as mess_name,
  ma.is_active
FROM public.mess_admins ma
JOIN public.users u ON ma.user_id = u.id
JOIN public.messes m ON ma.mess_id = m.id
WHERE u.email = 'usha011993@gmail.com';

-- =====================================================
-- Summary
-- =====================================================

/*
✅ ADMIN ACCOUNT CREATED SUCCESSFULLY!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                 LOGIN CREDENTIALS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Email:    usha011993@gmail.com
🔑 Password: usha@0693$*
🏢 Mess:     ओम साई भोजनालय (OM SAI BHOJNALAYA)
👤 Role:     Admin (Owner)
✅ Status:   Active

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              SUBSCRIPTION PLANS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🍽️  Lunch + Dinner:    ₹2600/month
📅 Half Month (15 Days): ₹1300
🥗 Lunch OR Dinner:     ₹1500/month

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                   NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. 🌐 Go to: http://localhost:3000/login
2. 📧 Enter: usha011993@gmail.com
3. 🔑 Enter: usha@0693$*
4. 🎯 Access admin dashboard
5. 👥 Start managing members!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
              ADMIN CAPABILITIES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ Add/edit/delete members
✅ Approve membership requests
✅ View payment history
✅ Manage subscription plans
✅ Send notifications
✅ View analytics and reports
✅ Export member data

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
*/
