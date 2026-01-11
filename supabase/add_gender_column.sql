-- ============================================================================
-- Add Gender Column to Users Table
-- ============================================================================
-- This migration adds a gender column to support gender-based pricing
-- Male: Full Time ₹2,600, Half Time ₹1,500
-- Female: Full Time ₹2,100, Half Time ₹1,000
-- ============================================================================

-- Step 1: Add gender column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'gender'
  ) THEN
    -- Add the column with 'male' as default for existing users
    ALTER TABLE users ADD COLUMN gender TEXT CHECK (gender IN ('male', 'female')) DEFAULT 'male';
    
    -- Add helpful comment
    COMMENT ON COLUMN users.gender IS 'Gender of the user for gender-based pricing: male or female';
    
    RAISE NOTICE '✅ SUCCESS: Column gender added to users table';
    RAISE NOTICE '✅ All existing users defaulted to male gender';
  ELSE
    RAISE NOTICE '✓ Column gender already exists - no changes needed';
  END IF;
END $$;

-- Step 2: Create index for better query performance
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'users' AND indexname = 'idx_users_gender'
  ) THEN
    CREATE INDEX idx_users_gender ON users(gender);
    RAISE NOTICE '✅ Index created for gender column';
  ELSE
    RAISE NOTICE '✓ Index already exists for gender column';
  END IF;
END $$;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check if column was added successfully
DO $$
DECLARE
  col_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'gender'
  ) INTO col_exists;
  
  IF col_exists THEN
    RAISE NOTICE '✅ VERIFIED: gender column exists in users';
  ELSE
    RAISE WARNING '⚠️ WARNING: gender column was not created!';
  END IF;
END $$;

-- Display gender distribution
DO $$
DECLARE
  male_count integer;
  female_count integer;
  total_count integer;
BEGIN
  SELECT COUNT(*) INTO male_count FROM users WHERE gender = 'male';
  SELECT COUNT(*) INTO female_count FROM users WHERE gender = 'female';
  SELECT COUNT(*) INTO total_count FROM users;
  
  RAISE NOTICE '====================================';
  RAISE NOTICE '📊 GENDER DISTRIBUTION';
  RAISE NOTICE '====================================';
  RAISE NOTICE 'Male users: %', male_count;
  RAISE NOTICE 'Female users: %', female_count;
  RAISE NOTICE 'Total users: %', total_count;
  RAISE NOTICE '====================================';
END $$;

-- ============================================================================
-- IMPORTANT NOTES:
-- ============================================================================
-- ✅ This migration is safe - it only ADDS, never DELETES
-- ✅ All existing user data remains intact
-- ✅ New users can specify their gender during registration
-- ✅ Gender-based pricing:
--    - Male Full Time (Lunch + Dinner): ₹2,600/month
--    - Male Half Time (Lunch OR Dinner): ₹1,500/month
--    - Female Full Time (Lunch + Dinner): ₹1,800/month
--    - Female Half Time (Lunch OR Dinner): ₹1,000/month
-- ============================================================================
