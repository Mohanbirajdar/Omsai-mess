-- ============================================================================
-- Find Mess Table and Update Pricing for Gender-Based Plans
-- ============================================================================
-- This script will help you find your mess/restaurant table and update pricing
-- ============================================================================

-- Step 1: Find which table stores mess/restaurant data
-- Run this first to see what tables you have:

SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
  AND (
    table_name LIKE '%mess%' 
    OR table_name LIKE '%restaurant%'
    OR table_name LIKE '%admin%'
  )
ORDER BY table_name;

-- ============================================================================
-- Step 2: Check if pricing column exists in users table
-- (Sometimes pricing is stored with admin user, not in separate mess table)
-- ============================================================================

-- Check users table structure
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;

-- ============================================================================
-- Step 3: Update pricing in messes table (CORRECT TABLE)
-- ============================================================================

-- Update pricing for all messes with gender-based pricing
UPDATE messes
SET pricing = jsonb_build_object(
  'male_full_month', 2600,
  'male_half_month', 1500,
  'female_full_month', 1800,
  'female_half_month', 1000,
  'full_month', 2600,
  'half_month', 1500,
  'single_morning', 500,
  'single_evening', 500,
  'double_time', 2600
);

-- Verify the update
SELECT id, name, admin_id, pricing
FROM messes;

-- ============================================================================
-- INSTRUCTIONS:
-- ============================================================================
-- ✅ Gender columns are already added to users and membership_requests tables!
-- 
-- NOW RUN: Step 3 to update pricing in messes table
-- 
-- This will update the pricing structure to include gender-based pricing:
--    - Male Full Time: ₹2,600/month
--    - Male Half Time: ₹1,500/month
--    - Female Full Time: ₹1,800/month
--    - Female Half Time: ₹1,000/month
-- 
-- Note: The pricing is already hardcoded in your frontend, so this is optional.
-- ============================================================================
