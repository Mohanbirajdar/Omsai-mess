-- First, let's check current policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check 
FROM pg_policies 
WHERE tablename = 'membership_requests';

-- Drop all existing policies
DROP POLICY IF EXISTS "Enable insert for anyone" ON membership_requests;
DROP POLICY IF EXISTS "Enable select for authenticated users" ON membership_requests;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON membership_requests;

-- Create new policies with proper permissions
-- Allow anonymous users to insert (for signup)
CREATE POLICY "Anyone can insert membership requests"
ON membership_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Allow ALL authenticated users to read (not just admins)
CREATE POLICY "Authenticated users can read all requests"
ON membership_requests
FOR SELECT
TO authenticated
USING (true);

-- Allow ALL authenticated users to update (we'll check admin role in API)
CREATE POLICY "Authenticated users can update requests"
ON membership_requests
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Verify the policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd 
FROM pg_policies 
WHERE tablename = 'membership_requests';
