-- ============================================================================
-- Add Gender and Membership Type to Membership Requests Table
-- ============================================================================
-- This migration adds gender and membership_type columns to support gender-based pricing
-- ============================================================================

-- Step 1: Add gender column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'membership_requests' AND column_name = 'gender'
  ) THEN
    -- Add the column with 'male' as default
    ALTER TABLE membership_requests ADD COLUMN gender TEXT CHECK (gender IN ('male', 'female')) DEFAULT 'male';
    
    -- Add helpful comment
    COMMENT ON COLUMN membership_requests.gender IS 'Gender of the member for gender-based pricing: male or female';
    
    RAISE NOTICE '✅ SUCCESS: Column gender added to membership_requests table';
  ELSE
    RAISE NOTICE '✓ Column gender already exists - no changes needed';
  END IF;
END $$;

-- Step 2: Add membership_type column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'membership_requests' AND column_name = 'membership_type'
  ) THEN
    -- Add the column with 'both' as default
    ALTER TABLE membership_requests ADD COLUMN membership_type TEXT CHECK (membership_type IN ('both', 'lunch', 'dinner')) DEFAULT 'both';
    
    -- Add helpful comment
    COMMENT ON COLUMN membership_requests.membership_type IS 'Membership type: both (lunch+dinner), lunch only, or dinner only';
    
    RAISE NOTICE '✅ SUCCESS: Column membership_type added to membership_requests table';
  ELSE
    RAISE NOTICE '✓ Column membership_type already exists - no changes needed';
  END IF;
END $$;

-- Step 3: Create indexes for better query performance
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'membership_requests' AND indexname = 'idx_membership_requests_gender'
  ) THEN
    CREATE INDEX idx_membership_requests_gender ON membership_requests(gender);
    RAISE NOTICE '✅ Index created for gender column';
  ELSE
    RAISE NOTICE '✓ Index already exists for gender column';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes 
    WHERE tablename = 'membership_requests' AND indexname = 'idx_membership_requests_type'
  ) THEN
    CREATE INDEX idx_membership_requests_type ON membership_requests(membership_type);
    RAISE NOTICE '✅ Index created for membership_type column';
  ELSE
    RAISE NOTICE '✓ Index already exists for membership_type column';
  END IF;
END $$;

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- Check if columns were added successfully
DO $$
DECLARE
  gender_exists boolean;
  type_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'membership_requests' AND column_name = 'gender'
  ) INTO gender_exists;
  
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'membership_requests' AND column_name = 'membership_type'
  ) INTO type_exists;
  
  IF gender_exists AND type_exists THEN
    RAISE NOTICE '✅ VERIFIED: Both gender and membership_type columns exist';
  ELSE
    IF NOT gender_exists THEN
      RAISE WARNING '⚠️ WARNING: gender column was not created!';
    END IF;
    IF NOT type_exists THEN
      RAISE WARNING '⚠️ WARNING: membership_type column was not created!';
    END IF;
  END IF;
END $$;

-- Display membership request distribution
DO $$
DECLARE
  male_count integer;
  female_count integer;
  both_type integer;
  lunch_type integer;
  dinner_type integer;
  total_count integer;
BEGIN
  SELECT COUNT(*) INTO male_count FROM membership_requests WHERE gender = 'male';
  SELECT COUNT(*) INTO female_count FROM membership_requests WHERE gender = 'female';
  SELECT COUNT(*) INTO both_type FROM membership_requests WHERE membership_type = 'both';
  SELECT COUNT(*) INTO lunch_type FROM membership_requests WHERE membership_type = 'lunch';
  SELECT COUNT(*) INTO dinner_type FROM membership_requests WHERE membership_type = 'dinner';
  SELECT COUNT(*) INTO total_count FROM membership_requests;
  
  RAISE NOTICE '====================================';
  RAISE NOTICE '📊 MEMBERSHIP REQUESTS DISTRIBUTION';
  RAISE NOTICE '====================================';
  RAISE NOTICE 'Male requests: %', male_count;
  RAISE NOTICE 'Female requests: %', female_count;
  RAISE NOTICE 'Both meals: %', both_type;
  RAISE NOTICE 'Lunch only: %', lunch_type;
  RAISE NOTICE 'Dinner only: %', dinner_type;
  RAISE NOTICE 'Total requests: %', total_count;
  RAISE NOTICE '====================================';
END $$;

-- ============================================================================
-- IMPORTANT NOTES:
-- ============================================================================
-- ✅ This migration is safe - it only ADDS, never DELETES
-- ✅ All existing membership request data remains intact
-- ✅ Existing requests default to male/both
-- ✅ Gender-based pricing:
--    - Male Full Time (Lunch + Dinner): ₹2,600/month
--    - Male Half Time (Lunch OR Dinner): ₹1,500/month
--    - Female Full Time (Lunch + Dinner): ₹1,800/month
--    - Female Half Time (Lunch OR Dinner): ₹1,000/month
-- ============================================================================
