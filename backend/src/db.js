import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    'postgresql://grado_user:grado_password@localhost:5432/grado_ni_yano',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

export async function waitForDatabase(maxRetries = 15, delayMs = 2000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (attempt === maxRetries) throw err;
      console.log(`[db] Waiting for PostgreSQL (attempt ${attempt}/${maxRetries})...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

export async function initSchema() {
  const candidates = [
    path.resolve(__dirname, '../../database/init.sql'),
    path.resolve(__dirname, '../database/init.sql'),
  ];
  const schemaPath = candidates.find((p) => fs.existsSync(p));
  if (!schemaPath) {
    throw new Error('Could not find database/init.sql');
  }
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  await pool.query(sql);
}
