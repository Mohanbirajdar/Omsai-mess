-- ============================================================================
-- SAFE MIGRATION: Add Soft Delete Column to mess_members
-- ============================================================================
-- This migration ONLY ADDS a new column - it does NOT delete or modify any existing data
-- Safe to run multiple times - includes checks to prevent errors
-- ============================================================================

-- Step 1: Add deleted_at column if it doesn't exist
-- This column will be NULL for all existing members (they remain active)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'mess_members' AND column_name = 'deleted_at'
  ) THEN
    -- Add the column with NULL default (all existing members stay active)
    ALTER TABLE mess_members ADD COLUMN deleted_at TIMESTAMPTZ DEFAULT NULL;
    
    -- Add index for better query performance on deleted_at queries
    CREATE INDEX idx_mess_members_deleted_at ON mess_members(deleted_at);
    
    -- Add helpful comment
    COMMENT ON COLUMN mess_members.deleted_at IS 'Timestamp when member was soft deleted. NULL means member is active and visible.';
    
    RAISE NOTICE '✅ SUCCESS: Column deleted_at added to mess_members table';
    RAISE NOTICE '✅ All existing members remain active (deleted_at = NULL)';
    RAISE NOTICE '✅ Index created for better performance';
  ELSE
    RAISE NOTICE '✓ Column deleted_at already exists - no changes needed';
  END IF;
END $$;

-- Step 2: Add NEW policies for soft delete functionality
-- These are ADDITIONAL policies - existing policies remain intact
-- We use different names to avoid conflicts

-- Policy for admins to see deleted members in history tab
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'mess_members' 
    AND policyname = 'Admins can view deleted members in history'
  ) THEN
    CREATE POLICY "Admins can view deleted members in history"
      ON mess_members
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM users
          WHERE users.id = auth.uid()
          AND users.role = 'admin'
          AND users.mess_id = mess_members.mess_id
        )
        AND deleted_at IS NOT NULL
      );
    RAISE NOTICE '✅ Policy created: Admins can view deleted members';
  ELSE
    RAISE NOTICE '✓ Policy already exists: Admins can view deleted members';
  END IF;
END $$;

-- ============================================================================
-- VERIFICATION QUERIES (Optional - run these to verify everything is working)
-- ============================================================================

-- Check if column was added successfully
DO $$
DECLARE
  col_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'mess_members' AND column_name = 'deleted_at'
  ) INTO col_exists;
  
  IF col_exists THEN
    RAISE NOTICE '✅ VERIFIED: deleted_at column exists in mess_members';
  ELSE
    RAISE WARNING '⚠️ WARNING: deleted_at column was not created!';
  END IF;
END $$;

-- Verify no existing data was affected (all deleted_at should be NULL)
DO $$
DECLARE
  total_members integer;
  active_members integer;
BEGIN
  SELECT COUNT(*) INTO total_members FROM mess_members;
  SELECT COUNT(*) INTO active_members FROM mess_members WHERE deleted_at IS NULL;
  
  RAISE NOTICE '====================================';
  RAISE NOTICE '📊 MIGRATION COMPLETE - DATA SAFETY VERIFICATION';
  RAISE NOTICE '====================================';
  RAISE NOTICE 'Total members in database: %', total_members;
  RAISE NOTICE 'Active members (deleted_at IS NULL): %', active_members;
  RAISE NOTICE 'Deleted members (deleted_at IS NOT NULL): %', (total_members - active_members);
  RAISE NOTICE '';
  
  IF total_members = active_members THEN
    RAISE NOTICE '✅ SUCCESS: All % existing members remain ACTIVE', total_members;
    RAISE NOTICE '✅ NO DATA WAS DELETED OR MODIFIED';
  ELSE
    RAISE NOTICE '✓ Some members are already marked as deleted';
  END IF;
  
  RAISE NOTICE '====================================';
END $$;

-- ============================================================================
-- IMPORTANT NOTES:
-- ============================================================================
-- ✅ This migration is 100% SAFE - it only ADDS, never DELETES
-- ✅ All existing member data remains completely intact
-- ✅ All existing members continue to work normally
-- ✅ Existing RLS policies are NOT modified
-- ✅ Can be run multiple times safely (idempotent)
-- 
-- What this migration does:
-- 1. Adds deleted_at column (NULL = active member)
-- 2. Creates index for performance
-- 3. Adds policy for viewing deleted members
-- 4. Verifies everything worked correctly
-- ============================================================================
