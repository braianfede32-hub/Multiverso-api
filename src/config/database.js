import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  // --- ESTO ES LO QUE AGREGAMOS PARA CONECTAR A SUPABASE ---
  ssl: {
    rejectUnauthorized: false
  }
  // ---------------------------------------------------------
});

pool.on('error', (err) => {
  console.error('Error no esperado en el pool de conexiones', err);
});

export default pool;
