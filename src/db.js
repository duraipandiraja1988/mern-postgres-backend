const { Pool } = require('pg');

// Neon connection strings may include channel_binding=require, which the
// pg driver does not support; strip it so the connection succeeds.
const rawUrl = process.env.DATABASE_URL || '';
const connectionString = rawUrl.replace(/([?&])channel_binding=[^&]*&?/, '$1').replace(/[?&]$/, '');

const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Create tables on startup so a fresh SQA/UAT database works immediately
// after deployment, without a manual migration step.
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
  `);
}

module.exports = pool;
module.exports.initDb = initDb;
