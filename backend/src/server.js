const { createApp } = require('./app');
const { initDatabase } = require('./db/database');

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

async function startServer() {
  try {
    await initDatabase();
    const app = createApp();

    app.listen(PORT, HOST, () => {
      console.log('===========================================================');
      console.log('  Backend API REST - Gestión de Vehículos (PostgreSQL)');
      console.log(`  API REST (Endpoints): http://localhost:${PORT}/api/vehiculos`);
      console.log(`  Salud del servicio:   http://localhost:${PORT}/api/health`);
      console.log(`  CORS permitido:       ${process.env.CORS_ORIGIN || 'http://localhost:8080'}`);
      console.log('===========================================================');
    });
  } catch (error) {
    console.error('[ERROR FATAL] No se pudo iniciar el servidor:', error);
    process.exit(1);
  }
}

startServer();
