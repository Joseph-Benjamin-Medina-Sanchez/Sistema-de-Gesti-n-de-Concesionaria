const express = require('express');
const cors = require('cors');
const vehiculoRoutes = require('./routes/vehiculoRoutes');
const { pool } = require('./db/database');

function buildCorsOptions() {
  const rawOrigins =
    process.env.CORS_ORIGIN ||
    'http://localhost:8080,http://127.0.0.1:8080,http://localhost:3000';

  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const corsError = new Error(`Origen no permitido por política CORS: ${origin}`);
      corsError.status = 403;
      return callback(corsError);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  };
}

function createApp() {
  const app = express();
  const corsOptions = buildCorsOptions();

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));
  app.use(express.json({ limit: '1mb' }));

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({
        ok: false,
        mensaje: 'El formato JSON enviado en la petición no es válido.',
      });
    }
    return next(err);
  });

  app.get('/', (req, res) => {
    res.status(200).json({
      ok: true,
      servicio: 'API REST - Gestión de Vehículos',
      endpoints: {
        salud: '/api/health',
        vehiculos: '/api/vehiculos',
      },
    });
  });

  app.get('/api/health', async (req, res) => {
    try {
      await pool.query('SELECT 1');
      res.status(200).json({
        ok: true,
        servicio: 'API REST - Gestión de Vehículos',
        baseDatos: 'PostgreSQL',
        estado: 'activo',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(503).json({
        ok: false,
        servicio: 'API REST - Gestión de Vehículos',
        baseDatos: 'sin conexión',
        mensaje: error.message,
      });
    }
  });

  app.use('/api/vehiculos', vehiculoRoutes);

  app.use('/api', (req, res) => {
    res.status(404).json({
      ok: false,
      mensaje: `La ruta ${req.method} ${req.originalUrl} no existe en la API.`,
    });
  });

  app.use((err, req, res, next) => {
    if (err && err.status === 403) {
      return res.status(403).json({
        ok: false,
        mensaje: err.message,
      });
    }
    console.error('[ERROR INTERNO]', err);
    return res.status(500).json({
      ok: false,
      mensaje: 'Ocurrió un error interno en el servidor.',
    });
  });

  return app;
}

module.exports = { createApp };
