const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { Pool } = require('pg');
const devDb = require('./devDatabase');

async function check() {
  console.log("\n=======================================================");
  console.log("   CamFoundr Database Connection Diagnostic Tool");
  console.log("=======================================================\n");

  const host = (process.env.PG_DB_HOST || '').trim();
  const user = (process.env.PG_DB_USER || '').trim();
  const port = parseInt(process.env.PG_DB_PORT, 10) || 5432;
  const dbName = (process.env.PG_DB_NAME || 'postgres').trim();

  console.log(`📡 Remote PostgreSQL Configuration:`);
  console.log(`   Host:     ${host}`);
  console.log(`   User:     ${user}`);
  console.log(`   Port:     ${port}`);
  console.log(`   Database: ${dbName}\n`);

  console.log(`⏳ Testing live connection to PostgreSQL (${host}:${port})...`);

  const pool = new Pool({
    host,
    user,
    password: (process.env.PG_DB_PASSWORD || '').trim(),
    database: dbName,
    port,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });

  try {
    const res = await pool.query('SELECT NOW() as time, current_database() as db');
    console.log(`\n✅ REMOTE POSTGRESQL IS LIVE & CONNECTED!`);
    console.log(`   Server time: ${res.rows[0].time}`);
    console.log(`   Database:    ${res.rows[0].db}`);
  } catch (err) {
    console.log(`\n⚠️  REMOTE POSTGRESQL NOT REACHABLE:`);
    console.log(`   Error: ${err.message}`);

    if (err.message.includes('tenant') && err.message.includes('not found')) {
      console.log(`\n💡 CAUSE: Your Supabase project appears to be PAUSED.`);
      console.log(`   Supabase automatically pauses free projects after 7 days of inactivity.`);
      console.log(`   To restore: Open your Supabase Dashboard and click "Restore Project".`);
    }

    console.log(`\n🛡️  LOCAL DEV RESILIENCE ACTIVE:`);
    console.log(`   The server is seamlessly backed by the Local Dev Real-Data Engine.`);
    console.log(`   Data is persistently stored in: server/data/dev_db.json`);
  } finally {
    await pool.end().catch(() => {});
  }

  // Check local dev DB
  const userCount = devDb.getTable('users').length;
  const blogCount = devDb.getTable('blogs').length;
  const postCount = devDb.getTable('posts').length;
  const eventCount = devDb.getTable('events').length;

  console.log(`\n📊 Local Real Data Inventory (server/data/dev_db.json):`);
  console.log(`   👥 Users:  ${userCount}`);
  console.log(`   📖 Blogs:  ${blogCount} (${devDb.getTable('blogs').filter(b => b.status === 'pending').length} pending approval)`);
  console.log(`   📝 Posts:  ${postCount}`);
  console.log(`   📅 Events: ${eventCount}\n`);
  console.log("=======================================================\n");
  process.exit(0);
}

check();
