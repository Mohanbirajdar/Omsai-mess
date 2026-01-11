const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function createTable() {
  console.log('Creating membership_requests table...\n');
  
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    // First, check if table exists
    const { data: existingTable, error: checkError } = await supabase
      .from('membership_requests')
      .select('id')
      .limit(1);

    if (!checkError) {
      console.log('✅ Table already exists!');
      return;
    }

    console.log('Table does not exist. Creating...\n');
    
    // Create table using raw SQL
    const { error } = await supabase.rpc('exec_sql', { 
      sql: `
        CREATE TABLE membership_requests (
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
        
        ALTER TABLE membership_requests ENABLE ROW LEVEL SECURITY;
        
        CREATE POLICY "Enable insert for anon" ON membership_requests FOR INSERT TO anon WITH CHECK (true);
        CREATE POLICY "Enable select for authenticated" ON membership_requests FOR SELECT TO authenticated USING (true);
        CREATE POLICY "Enable update for authenticated" ON membership_requests FOR UPDATE TO authenticated USING (true);
      `
    });

    if (error) {
      throw error;
    }

    console.log('✅ Table created successfully!');
    
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.log('\n📋 Please copy and run this SQL in Supabase Dashboard (https://supabase.com/dashboard)');
    console.log('   Go to: SQL Editor -> New Query\n');
    console.log(`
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

ALTER TABLE membership_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable insert for anon" ON membership_requests FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Enable select for authenticated" ON membership_requests FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable update for authenticated" ON membership_requests FOR UPDATE TO authenticated USING (true);
    `);
  }
}

createTable();
