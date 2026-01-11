-- Admin Read-Only Access Policies
-- Regular admins can only READ data
-- Only Usha Pawar (mess owner) can CREATE/UPDATE/DELETE

-- ============================================
-- IMPORTANT: First, enable RLS and drop old policies
-- ============================================

-- Enable RLS on all tables
ALTER TABLE mess_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_requests ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Admins can view all members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can add members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can update members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can delete members" ON mess_members;
DROP POLICY IF EXISTS "Admins can view payments" ON payments;
DROP POLICY IF EXISTS "Users can view own payments" ON payments;
DROP POLICY IF EXISTS "Only owner can manage payments" ON payments;
DROP POLICY IF EXISTS "Admins can view requests" ON subscription_requests;
DROP POLICY IF EXISTS "Users can view own requests" ON subscription_requests;
DROP POLICY IF EXISTS "Only owner can manage requests" ON subscription_requests;

-- ============================================
-- MESS_MEMBERS TABLE POLICIES
-- ============================================

-- Allow all admins to READ members
CREATE POLICY "Admins can view all members"
ON mess_members FOR SELECT
TO authenticated
USING (
  -- Check if user has admin role in metadata
  (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin')
  OR
  (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
  OR
  -- Or check if user is the owner
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- Only owner (Usha Pawar) can INSERT members
CREATE POLICY "Only owner can add members"
ON mess_members FOR INSERT
TO authenticated
WITH CHECK (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- Only owner can UPDATE members
CREATE POLICY "Only owner can update members"
ON mess_members FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- Only owner can DELETE members
CREATE POLICY "Only owner can delete members"
ON mess_members FOR DELETE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- ============================================
-- PAYMENTS TABLE POLICIES
-- ============================================

-- Admins can view all payments
CREATE POLICY "Admins can view payments"
ON payments FOR SELECT
TO authenticated
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin')
  OR
  (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
  OR
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
  OR
  user_id = auth.uid()
);

-- Only owner can INSERT/UPDATE/DELETE payments
CREATE POLICY "Only owner can manage payments"
ON payments FOR INSERT
TO authenticated
WITH CHECK (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

CREATE POLICY "Only owner can update payments"
ON payments FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

CREATE POLICY "Only owner can delete payments"
ON payments FOR DELETE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- ============================================
-- SUBSCRIPTION_REQUESTS TABLE POLICIES
-- ============================================

-- Admins can view all requests, users can view their own
CREATE POLICY "Admins can view requests"
ON subscription_requests FOR SELECT
TO authenticated
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin')
  OR
  (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
  OR
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
  OR
  user_id = auth.uid()
);

-- Users can create their own requests
CREATE POLICY "Users can create requests"
ON subscription_requests FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
);

-- Only owner can approve/reject requests
CREATE POLICY "Only owner can manage requests"
ON subscription_requests FOR UPDATE
TO authenticated
USING (
  auth.jwt() ->> 'email' = 'usha011993@gmail.com'
);

-- ============================================
-- TEST THE POLICIES
-- ============================================

-- After running these policies, test with:
-- 1. Login as admin (not owner)
-- 2. Try to view members: SELECT * FROM mess_members; (should work)
-- 3. Try to add member: INSERT INTO mess_members (...) (should fail)
-- 4. Login as owner (usha011993@gmail.com)
-- 5. Try all operations (should work)

-- ============================================
-- TROUBLESHOOTING
-- ============================================

-- If still getting errors, check current policies:
-- SELECT * FROM pg_policies WHERE tablename IN ('mess_members', 'payments', 'subscription_requests');

-- Check user's JWT token:
-- SELECT auth.jwt() ->> 'email', 
--        auth.jwt() -> 'user_metadata' ->> 'role',
--        auth.jwt() -> 'app_metadata' ->> 'role';

-- Disable RLS temporarily for testing (CAUTION: Only for debugging):
-- ALTER TABLE mess_members DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE subscription_requests DISABLE ROW LEVEL SECURITY;
