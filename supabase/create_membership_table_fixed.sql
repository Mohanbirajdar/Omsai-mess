-- Create membership_requests table if not exists
CREATE TABLE IF NOT EXISTS membership_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  parent_mobile TEXT,
  joining_date DATE,
  password_hash TEXT NOT NULL,
  avatar_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS if not already enabled
ALTER TABLE membership_requests ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Enable insert for anyone" ON membership_requests;
DROP POLICY IF EXISTS "Enable select for authenticated users" ON membership_requests;
DROP POLICY IF EXISTS "Enable update for authenticated users" ON membership_requests;

-- Create fresh policies
CREATE POLICY "Enable insert for anyone" ON membership_requests 
FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable select for authenticated users" ON membership_requests 
FOR SELECT TO authenticated USING (true);

CREATE POLICY "Enable update for authenticated users" ON membership_requests 
FOR UPDATE TO authenticated USING (true);
