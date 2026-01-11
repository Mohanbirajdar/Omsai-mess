-- Create membership_requests table
CREATE TABLE IF NOT EXISTS membership_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  parent_mobile TEXT,
  joining_date DATE,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email and status for faster lookups
CREATE INDEX IF NOT EXISTS idx_membership_requests_email ON membership_requests(email);
CREATE INDEX IF NOT EXISTS idx_membership_requests_status ON membership_requests(status);
CREATE INDEX IF NOT EXISTS idx_membership_requests_requested_at ON membership_requests(requested_at DESC);

-- Enable RLS
ALTER TABLE membership_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Admins can view all requests
CREATE POLICY "Admins can view all membership requests"
ON membership_requests
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Admins can update requests (approve/reject)
CREATE POLICY "Admins can update membership requests"
ON membership_requests
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Anyone can create a membership request (public signup)
CREATE POLICY "Anyone can create membership requests"
ON membership_requests
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_membership_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER membership_requests_updated_at
BEFORE UPDATE ON membership_requests
FOR EACH ROW
EXECUTE FUNCTION update_membership_requests_updated_at();
