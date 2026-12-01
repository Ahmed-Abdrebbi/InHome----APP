const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const db = require('./config/db');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', async (_req, res) => {
  try {
    await db.checkHealth();
    res.json({
      status: 'ok',
      db: 'ok',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      db: 'down',
      error: err.message,
      timestamp: new Date().toISOString(),
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ error: `Route non trouvée: ${req.method} ${req.originalUrl}` });
});

// Express 5 central error handler
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const payload = {
    error: err.message || 'Erreur interne du serveur',
  };
  if (err.fields) {
    payload.fields = err.fields;
  }
  if (status >= 500 && env.NODE_ENV !== 'production') {
    console.error('[error]', err);
  }
  res.status(status).json(payload);
});

module.exports = app;
