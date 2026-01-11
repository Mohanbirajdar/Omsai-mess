-- =====================================================
-- Migrate Subscription Types to New System
-- This updates the database ENUM and existing data
-- =====================================================

-- Step 1: Check current ENUM values
SELECT enumlabel 
FROM pg_enum 
WHERE enumtypid = 'subscription_type'::regtype
ORDER BY enumsortorder;

-- Step 2: Add new ENUM values if they don't exist
DO $$ 
BEGIN
    -- Add 'single_time' if it doesn't exist
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum 
        WHERE enumlabel = 'single_time' 
        AND enumtypid = 'subscription_type'::regtype
    ) THEN
        ALTER TYPE subscription_type ADD VALUE 'single_time';
        RAISE NOTICE 'Added single_time to ENUM';
    END IF;
END $$;

-- Step 3: Migrate existing data to new values
-- Map old values to new values before removing them

-- Migrate double_time -> full_month (both are 2600)
UPDATE mess_members 
SET subscription_type = 'full_month' 
WHERE subscription_type = 'double_time';

-- Migrate single_morning -> single_time
UPDATE mess_members 
SET subscription_type = 'single_time' 
WHERE subscription_type = 'single_morning';

-- Migrate single_evening -> single_time
UPDATE mess_members 
SET subscription_type = 'single_time' 
WHERE subscription_type = 'single_evening';

-- Step 4: Verify no old values remain
SELECT 
    subscription_type, 
    COUNT(*) as count 
FROM mess_members 
GROUP BY subscription_type
ORDER BY subscription_type;

-- Step 5: Remove old ENUM values (optional - requires recreating the type)
-- WARNING: This is a complex operation. Only run if you want to clean up completely.
-- Uncomment the section below to execute:

/*
-- Create new ENUM type
CREATE TYPE subscription_type_new AS ENUM ('full_month', 'half_month', 'single_time');

-- Update mess_members table to use new type
ALTER TABLE mess_members 
    ALTER COLUMN subscription_type TYPE subscription_type_new 
    USING subscription_type::text::subscription_type_new;

-- Drop old type and rename new one
DROP TYPE subscription_type;
ALTER TYPE subscription_type_new RENAME TO subscription_type;

RAISE NOTICE 'ENUM type recreated successfully';
*/

-- =====================================================
-- Verification Queries
-- =====================================================

-- Check all current subscription types
SELECT 
    'Current subscription types in database:' as info,
    subscription_type, 
    COUNT(*) as member_count,
    CASE 
        WHEN subscription_type = 'full_month' THEN '₹2600/month (Lunch + Dinner)'
        WHEN subscription_type = 'half_month' THEN '₹1300 (15 Days)'
        WHEN subscription_type = 'single_time' THEN '₹1500/month (Lunch OR Dinner)'
        ELSE 'Unknown plan'
    END as description
FROM mess_members 
GROUP BY subscription_type
ORDER BY subscription_type;

-- Check ENUM values
SELECT 
    'Available ENUM values:' as info,
    enumlabel as subscription_type
FROM pg_enum 
WHERE enumtypid = 'subscription_type'::regtype
ORDER BY enumsortorder;

-- =====================================================
-- Summary
-- =====================================================

/*
MIGRATION COMPLETE!

OLD PLAN MAPPING:
- double_time (₹2600) → full_month (₹2600) ✓
- single_morning (₹800) → single_time (₹1500) ✓
- single_evening (₹800) → single_time (₹1500) ✓

NEW PLANS:
✅ full_month - Lunch + Dinner (₹2600/month)
✅ half_month - 15 Days (₹1300)
✅ single_time - Lunch OR Dinner (₹1500/month)

NOTE: If members had single_morning or single_evening plans (₹800),
they are now on single_time (₹1500). You may need to adjust their
payment records or notify them of the price change.
*/
