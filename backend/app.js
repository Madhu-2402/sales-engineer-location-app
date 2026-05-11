const express = require('express');
const path = require('path');
const requestId = require('./middleware/requestId');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const locationRoutes = require('./routes/location');
const userRepo = require('./repositories/UserRepository');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(requestId);
app.use(express.json({ limit: '64kb' }));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Invalid JSON body',
        requestId: req.requestId,
      },
    });
  }
  return next(err);
});

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, X-Request-Id'
  );
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/health', (req, res) => {
  res.json({ ok: true, requestId: req.requestId });
});

app.use(express.static(path.join(__dirname, 'public')));

app.use('/auth', authRoutes);
app.use('/api/location', locationRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Not found',
      requestId: req.requestId,
    },
  });
});

app.use(errorHandler);

userRepo
  .init()
  .then(() => {
    app.listen(PORT, () => {
      logger.info('Server listening', { port: PORT });
    });
  })
  .catch((err) => {
    logger.error('Failed to initialize repository', { err: String(err) });
    process.exit(1);
  });

module.exports = app;
