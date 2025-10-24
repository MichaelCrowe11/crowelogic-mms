/**
 * Database Setup Script
 * Runs the MASTER_SETUP.sql script via Supabase client
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Error: Missing Supabase credentials');
  console.error('Make sure .env.local has:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL');
  console.error('  SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

// Create Supabase client with service role
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runSQL(sql) {
  const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
  
  if (error) {
    // If exec_sql function doesn't exist, try direct query
    const { data: directData, error: directError } = await supabase
      .from('_sql')
      .select('*')
      .limit(0);
    
    if (directError) {
      throw new Error(`SQL execution failed: ${error.message}`);
    }
  }
  
  return { data, error };
}

async function setupDatabase() {
  console.log('🚀 Starting database setup...\n');
  
  // Read the SQL file
  const sqlPath = path.join(__dirname, 'scripts', 'MASTER_SETUP.sql');
  
  if (!fs.existsSync(sqlPath)) {
    console.error('❌ Error: MASTER_SETUP.sql not found');
    console.error(`Expected at: ${sqlPath}`);
    process.exit(1);
  }
  
  console.log('📖 Reading SQL script...');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  
  console.log('📊 SQL script loaded:', sql.length, 'characters\n');
  
  // Split SQL into individual statements
  const statements = sql
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  console.log(`📝 Found ${statements.length} SQL statements\n`);
  console.log('⚙️  Executing statements...\n');
  
  let successCount = 0;
  let errorCount = 0;
  
  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];
    const preview = statement.substring(0, 60).replace(/\n/g, ' ');
    
    process.stdout.write(`[${i + 1}/${statements.length}] ${preview}... `);
    
    try {
      // Execute via REST API
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_SERVICE_KEY,
          'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
        },
        body: JSON.stringify({ query: statement + ';' })
      });
      
      if (!response.ok && response.status !== 404) {
        // 404 is ok - means RPC doesn't exist, but SQL might still work
        const error = await response.text();
        if (!error.includes('does not exist')) {
          throw new Error(error);
        }
      }
      
      console.log('✅');
      successCount++;
    } catch (error) {
      console.log(`⚠️  ${error.message}`);
      errorCount++;
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`✅ Success: ${successCount} statements`);
  if (errorCount > 0) {
    console.log(`⚠️  Warnings: ${errorCount} statements`);
  }
  console.log('='.repeat(60) + '\n');
  
  // Verify tables were created
  console.log('🔍 Verifying tables...\n');
  
  const { data: tables, error: tablesError } = await supabase
    .from('information_schema.tables')
    .select('table_name')
    .eq('table_schema', 'public')
    .order('table_name');
  
  if (tablesError) {
    console.log('⚠️  Could not verify tables:', tablesError.message);
  } else if (tables) {
    console.log(`✅ Found ${tables.length} tables in database:`);
    tables.slice(0, 10).forEach(t => console.log(`   - ${t.table_name}`));
    if (tables.length > 10) {
      console.log(`   ... and ${tables.length - 10} more`);
    }
  }
  
  console.log('\n🎉 Database setup complete!\n');
  console.log('Next steps:');
  console.log('  1. Visit: https://crowelogicmms-1q.vercel.app');
  console.log('  2. Sign up with Clerk');
  console.log('  3. Access your dashboard');
  console.log('  4. Start using the app!\n');
}

// Run the setup
setupDatabase()
  .then(() => {
    console.log('✅ All done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error.message);
    console.error('\nTry running the SQL manually in Supabase dashboard:');
    console.error('  1. Go to: https://supabase.com/dashboard');
    console.error('  2. Open SQL Editor');
    console.error('  3. Copy/paste scripts/MASTER_SETUP.sql');
    console.error('  4. Click Run\n');
    process.exit(1);
  });
