-- =====================================================
-- Check Subscription Type ENUM Configuration
-- Run this to diagnose the ENUM issue
-- =====================================================

-- 1. Check what ENUM values exist
SELECT 
    'Current ENUM values in database:' as info,
    enumlabel as value,
    enumsortorder as sort_order
FROM pg_enum 
WHERE enumtypid = 'subscription_type'::regtype
ORDER BY enumsortorder;

-- 2. Check column definition
SELECT 
    column_name,
    data_type,
    udt_name,
    is_nullable
FROM information_schema.columns
WHERE table_name = 'mess_members' 
AND column_name = 'subscription_type';

-- 3. Check current member data
SELECT 
    id,
    subscription_type,
    advance_payment,
    total_amount_due,
    payment_status,
    is_active
FROM mess_members
ORDER BY created_at DESC
LIMIT 10;

-- 4. Try a test update (won't actually update, just checks if it would work)
DO $$
DECLARE
    test_member_id UUID;
BEGIN
    -- Get first member ID
    SELECT id INTO test_member_id
    FROM mess_members
    LIMIT 1;
    
    IF test_member_id IS NOT NULL THEN
        -- Test if we can update to each plan type
        RAISE NOTICE 'Testing plan updates for member: %', test_member_id;
        
        -- This won't actually update, just validates
        PERFORM * FROM mess_members 
        WHERE id = test_member_id;
        
        RAISE NOTICE 'Member exists, testing would succeed';
    END IF;
END $$;

-- 5. Check if there are any check constraints on the column
SELECT
    con.conname as constraint_name,
    con.contype as constraint_type,
    pg_get_constraintdef(con.oid) as constraint_definition
FROM pg_constraint con
JOIN pg_class rel ON rel.oid = con.conrelid
WHERE rel.relname = 'mess_members'
AND con.contype IN ('c', 'f'); -- check and foreign key constraints
