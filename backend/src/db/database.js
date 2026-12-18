const { Pool, types } = require('pg');

types.setTypeParser(1700, (value) => (value === null ? null : Number.parseFloat(value)));

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'vehiculos_user',
  password: process.env.DB_PASSWORD || 'vehiculos_pass',
  database: process.env.DB_NAME || 'vehiculos_db',
});

async function initDatabase(reintentos = 10, esperaMs = 2000) {
  for (let intento = 1; intento <= reintentos; intento += 1) {
    try {
      await pool.query('SELECT 1');
      console.log(`[BD] Conexión exitosa con PostgreSQL (${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.DB_NAME || 'vehiculos_db'}).`);
      return pool;
    } catch (error) {
      console.warn(`[BD] Intento ${intento}/${reintentos} fallido al conectar con PostgreSQL: ${error.message}`);
      if (intento === reintentos) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, esperaMs));
    }
  }
  return pool;
}

async function closeDatabase() {
  await pool.end();
}

module.exports = {
  pool,
  initDatabase,
  closeDatabase,
};
