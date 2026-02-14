const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config');
const routes = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Sécurité
app.use(helmet());
app.use(cors(config.cors));

// Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('dev'));

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'API Canva Connect Backend',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      auth: {
        login: 'GET /api/auth/login',
        callback: 'GET /api/auth/callback',
        refresh: 'POST /api/auth/refresh'
      },
      users: {
        me: 'GET /api/users/me'
      },
      designs: {
        create: 'POST /api/designs',
        get: 'GET /api/designs/:id',
        export: 'POST /api/designs/:id/export'
      },
      exports: {
        status: 'GET /api/exports/:id'
      },
      assets: {
        upload: 'POST /api/assets/upload',
        get: 'GET /api/assets/:id'
      },
      folders: {
        get: 'GET /api/folders/:id'
      }
    }
  });
});

app.use('/api', routes);

// Gestion erreurs
app.use(errorHandler);

module.exports = app;
