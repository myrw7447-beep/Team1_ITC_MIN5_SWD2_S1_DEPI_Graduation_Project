const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

// Ensure global Mongoose toJSON plugin is registered before any routes/models load
require('./config/database');

const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/errorMiddleware');

const app = express();

// Required behind reverse proxies (Render/Railway) for accurate req.ip and rate limiting
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}
app.use(express.json({ limit: '10kb' }));

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'success', data: { ok: true } });
});

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(YAML.load(path.join(__dirname, 'docs/openapi.yaml')))
);

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1', require('./routes/meRoutes'));
app.use('/api/v1', require('./routes/patientRoutes'));
app.use('/api/v1', require('./routes/noteRoutes'));
app.use('/api/v1', require('./routes/labResultRoutes'));
app.use('/api/v1', require('./routes/medicationRoutes'));
app.use('/api/v1', require('./routes/appointmentRoutes'));
app.use('/api/v1', require('./routes/doctorRoutes'));
app.use('/api/v1', require('./routes/adminRoutes'));
app.use('/api/v1', require('./routes/fhirRoutes'));
app.use('/api/v1', require('./routes/assistantRoutes'));
app.use('/api/v1', require('./routes/communicationRoutes'));

app.use((req, res, next) => {
  next(new AppError(`Cannot find ${req.originalUrl}`, 404));
});

app.use(errorHandler);

module.exports = app;
