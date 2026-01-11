-- ============================================
-- PROPER ACCESS CONTROL
-- ============================================
-- Owner (Usha Pawar): Full CRUD
-- Admins: Read-only
-- Users: Own data only

-- Enable RLS (only for tables that exist)
ALTER TABLE mess_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies from mess_members
DROP POLICY IF EXISTS "Authenticated users can view members" ON mess_members;
DROP POLICY IF EXISTS "Owner can manage members" ON mess_members;
DROP POLICY IF EXISTS "Admins can view all members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can add members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can update members" ON mess_members;
DROP POLICY IF EXISTS "Only owner can delete members" ON mess_members;

-- Drop all existing policies from payments
DROP POLICY IF EXISTS "Authenticated users can view payments" ON payments;
DROP POLICY IF EXISTS "Owner can manage payments" ON payments;
DROP POLICY IF EXISTS "Admins can view payments" ON payments;
DROP POLICY IF EXISTS "Only owner can manage payments" ON payments;
DROP POLICY IF EXISTS "Only owner can update payments" ON payments;
DROP POLICY IF EXISTS "Only owner can delete payments" ON payments;
DROP POLICY IF EXISTS "Admins and users can view payments" ON payments;
DROP POLICY IF EXISTS "Only owner can create payments" ON payments;

-- ============================================
-- MESS_MEMBERS TABLE
-- ============================================

-- Admins (including owner) can READ all members
CREATE POLICY "Admins can view all members"
ON mess_members FOR SELECT
TO authenticated
USING (
  -- Check if user is admin
  COALESCE(
    (current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role'),
    (current_setting('request.jwt.claims', true)::json->'app_metadata'->>'role')
  ) = 'admin'
);

-- ONLY owner (Usha Pawar) can INSERT members
CREATE POLICY "Only owner can add members"
ON mess_members FOR INSERT
TO authenticated
WITH CHECK (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ONLY owner can UPDATE members  
CREATE POLICY "Only owner can update members"
ON mess_members FOR UPDATE
TO authenticated
USING (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ONLY owner can DELETE members
CREATE POLICY "Only owner can delete members"
ON mess_members FOR DELETE
TO authenticated
USING (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ============================================
-- PAYMENTS TABLE
-- ============================================

-- Admins can READ all payments, users can read their own
CREATE POLICY "Admins and users can view payments"
ON payments FOR SELECT
TO authenticated
USING (
  -- User is admin
  COALESCE(
    (current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role'),
    (current_setting('request.jwt.claims', true)::json->'app_metadata'->>'role')
  ) = 'admin'
  OR
  -- User viewing their own payment
  user_id = auth.uid()
);

-- ONLY owner can create payments
CREATE POLICY "Only owner can create payments"
ON payments FOR INSERT
TO authenticated
WITH CHECK (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ONLY owner can update payments
CREATE POLICY "Only owner can update payments"
ON payments FOR UPDATE
TO authenticated
USING (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ONLY owner can delete payments
CREATE POLICY "Only owner can delete payments"
ON payments FOR DELETE
TO authenticated
USING (
  (current_setting('request.jwt.claims', true)::json->>'email') = 'usha011993@gmail.com'
);

-- ============================================
-- ACCESS SUMMARY
-- ============================================
-- Owner (usha011993@gmail.com): CREATE, READ, UPDATE, DELETE everything
-- Other Admins: READ ONLY (cannot add/edit/delete)
-- Regular Users: READ their own data
-- 
-- Note: This file only creates policies for mess_members and payments tables
-- If you have membership_requests table, create separate policies for it
-- ============================================
