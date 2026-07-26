import pg from 'pg';

const { Pool } = pg;

/**
 * Pool de conexiones a PostgreSQL.
 * Usa DATABASE_URL o las variables PG* estándar.
 *
 * Cuando tengas la BD lista, descomenta la inicialización
 * del esquema en src/db/init.sql y ejecuta las migraciones.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: false }
      : undefined,
});

pool.on('error', (err) => {
  console.error('Error inesperado en el pool de PostgreSQL:', err);
});

export default pool;
