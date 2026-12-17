const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { Pool } = require('pg');
const devDb = require('./devDatabase');

// Clean connection params
const host = (process.env.PG_DB_HOST || '').trim();
const user = (process.env.PG_DB_USER || '').trim();
const password = (process.env.PG_DB_PASSWORD || '').trim();
const database = (process.env.PG_DB_NAME || 'postgres').trim();
const port = parseInt(process.env.PG_DB_PORT, 10) || 5432;
const max = parseInt(process.env.PG_DB_LIMIT, 10) || 10;
const idleTimeoutMillis = parseInt(process.env.PG_IDLETIMEOUTMILLIS, 10) || 30000;

let pgPool = null;
let isPgConnected = false;
let isChecking = false;

// Initialize real PostgreSQL pool
try {
  pgPool = new Pool({
    host,
    user,
    password,
    database,
    port,
    max,
    idleTimeoutMillis,
    connectionTimeoutMillis: 4000,
    ssl: { rejectUnauthorized: false }
  });

  pgPool.on('error', (err) => {
    // Prevent unhandled error crashes
    if (isPgConnected) {
      console.warn("⚠️ [PostgreSQL Pool Error]:", err.message);
      isPgConnected = false;
    }
  });
} catch (err) {
  console.warn("⚠️ Could not initialize pg.Pool:", err.message);
}

// Background health check
async function checkPgHealth() {
  if (!pgPool || isChecking) return;
  isChecking = true;

  try {
    const client = await pgPool.connect();
    await client.query('SELECT 1');
    client.release();

    if (!isPgConnected) {
      console.log(`\n======================================================`);
      console.log(`✅ [Database] Live PostgreSQL CONNECTED (${host}:${port})`);
      console.log(`======================================================\n`);
      isPgConnected = true;
    }
  } catch (err) {
    if (isPgConnected) {
      console.warn(`⚠️ [Database] Lost connection to PostgreSQL: ${err.message}. Switching to Local Dev Store.`);
    }
    isPgConnected = false;
  } finally {
    isChecking = false;
  }
}

// Initial probe
checkPgHealth();

// Periodic retry probe every 20 seconds
setInterval(checkPgHealth, 20000).unref();

// Smart resilient pool interface
const resilientPool = {
  get isConnected() {
    return isPgConnected;
  },

  async query(text, values, callback) {
    // Support callback signature: pool.query(sql, values, cb) or pool.query(sql, cb)
    let cb = typeof values === 'function' ? values : callback;
    let actualValues = typeof values === 'function' ? [] : (values || []);

    // 1. Try real PostgreSQL if connected or if not checked yet
    if (pgPool && (isPgConnected || process.env.NODE_ENV === 'production')) {
      try {
        const result = await pgPool.query(text, actualValues);
        isPgConnected = true;
        if (cb) return cb(null, result);
        return result;
      } catch (err) {
        // If query failed due to connection/tenant issue, fall back to devDb in development
        if (process.env.NODE_ENV !== 'production') {
          console.warn(`⚠️ [PostgreSQL Query Failed: "${err.message}"]. Serving from Local Dev Real Data Store.`);
          isPgConnected = false;
          try {
            const devResult = await devDb.query(text, actualValues);
            if (cb) return cb(null, devResult);
            return devResult;
          } catch (devErr) {
            if (cb) return cb(devErr);
            throw devErr;
          }
        } else {
          if (cb) return cb(err);
          throw err;
        }
      }
    }

    // 2. Local Dev Real Data Engine (Instant, zero timeout, persistent)
    try {
      const devResult = await devDb.query(text, actualValues);
      if (cb) return cb(null, devResult);
      return devResult;
    } catch (err) {
      if (cb) return cb(err);
      throw err;
    }
  },

  async connect() {
    if (pgPool && isPgConnected) {
      return pgPool.connect();
    }
    // Return mock client for devDb
    return {
      query: (t, v) => resilientPool.query(t, v),
      release: () => {},
    };
  },

  async end() {
    if (pgPool) {
      await pgPool.end().catch(() => {});
    }
  },

  on(event, handler) {
    if (pgPool) {
      pgPool.on(event, handler);
    }
  }
};

module.exports = resilientPool;
