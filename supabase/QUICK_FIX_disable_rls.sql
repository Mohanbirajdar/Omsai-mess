-- ============================================
-- QUICK FIX: Temporarily disable RLS to test
-- ============================================
-- Run this FIRST to verify RLS is the issue
-- Then re-enable and apply proper policies

-- Disable RLS temporarily (for testing only)
ALTER TABLE mess_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_requests DISABLE ROW LEVEL SECURITY;

-- After confirming this fixes the issue:
-- 1. Re-run the admin_read_only_policies.sql file
-- 2. RLS will be re-enabled with proper policies
