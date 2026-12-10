import pg from 'pg';
const { Pool } = pg;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 15,
  idleTimeoutMillis: 30000,
  options: '-c search_path=routesphere,public'
});
export const q = (sql, params=[]) => pool.query(sql, params);
