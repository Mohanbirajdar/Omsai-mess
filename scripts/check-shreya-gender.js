const { createClient } = require('@supabase/supabase-js');
require('dotenv/config');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkShreyaGender() {
  console.log('🔍 Checking Shreya\'s gender in database...\n');

  // Find Shreya in users table
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select('id, name, gender')
    .ilike('name', '%shreya%');

  if (usersError) {
    console.error('❌ Error fetching users:', usersError);
    return;
  }

  if (!users || users.length === 0) {
    console.log('❌ No user found with name containing "shreya"');
    return;
  }

  console.log('📋 Found users:');
  users.forEach(user => {
    console.log(`  - ID: ${user.id}`);
    console.log(`  - Name: ${user.name}`);
    console.log(`  - Gender: ${user.gender || '(not set)'}\n`);
  });

  // Update Shreya's gender to female if needed
  for (const user of users) {
    if (!user.gender || user.gender !== 'female') {
      console.log(`🔧 Updating ${user.name}'s gender to female...`);
      
      const { error: updateError } = await supabase
        .from('users')
        .update({ gender: 'female' })
        .eq('id', user.id);

      if (updateError) {
        console.error('❌ Error updating gender:', updateError);
      } else {
        console.log('✅ Gender updated successfully!');
      }
    } else {
      console.log(`✅ ${user.name}'s gender is already set to female`);
    }
  }
}

checkShreyaGender();
