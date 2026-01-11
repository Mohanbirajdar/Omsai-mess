const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function setupMembershipRequests() {
  console.log('Setting up membership_requests table...\n');
  
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  // SQL to create the table
  const createTableSQL = `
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

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_membership_requests_email ON membership_requests(email);
    CREATE INDEX IF NOT EXISTS idx_membership_requests_status ON membership_requests(status);
    CREATE INDEX IF NOT EXISTS idx_membership_requests_requested_at ON membership_requests(requested_at DESC);

    -- Enable RLS
    ALTER TABLE membership_requests ENABLE ROW LEVEL SECURITY;

    -- Drop existing policies if they exist
    DROP POLICY IF EXISTS "Anyone can create membership requests" ON membership_requests;
    DROP POLICY IF EXISTS "Admins can view all membership requests" ON membership_requests;
    DROP POLICY IF EXISTS "Admins can update membership requests" ON membership_requests;

    -- Policy: Anyone can create a membership request
    CREATE POLICY "Anyone can create membership requests"
    ON membership_requests
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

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

    -- Policy: Admins can update requests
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

    -- Add updated_at trigger
    CREATE OR REPLACE FUNCTION update_membership_requests_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    DROP TRIGGER IF EXISTS membership_requests_updated_at ON membership_requests;
    
    CREATE TRIGGER membership_requests_updated_at
    BEFORE UPDATE ON membership_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_membership_requests_updated_at();
  `;

  try {
    // Execute the SQL
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: createTableSQL });
    
    if (error) {
      console.error('❌ Error creating table:', error.message);
      console.log('\n⚠️  Please run this SQL manually in Supabase Dashboard -> SQL Editor:');
      console.log('\n' + createTableSQL);
      process.exit(1);
    }

    console.log('✅ membership_requests table created successfully!');
    console.log('✅ Indexes created successfully!');
    console.log('✅ RLS policies set up successfully!');
    console.log('✅ Trigger created successfully!');
    console.log('\n🎉 Setup complete! You can now accept membership requests.');

  } catch (err) {
    console.error('❌ Error:', err.message);
    console.log('\n⚠️  Manual setup required. Please run this SQL in Supabase Dashboard -> SQL Editor:');
    console.log('\n' + createTableSQL);
    process.exit(1);
  }
}

setupMembershipRequests();
