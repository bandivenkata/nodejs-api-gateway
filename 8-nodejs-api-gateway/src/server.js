const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const winston = require('winston');

const authMiddleware = require('./middleware/auth');
const loggingMiddleware = require('./middleware/logging');
const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Logger ───────────────────────────────────────────────────────────────────
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});
app.locals.logger = logger;

// ─── Security & Middleware ─────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(',') || '*' }));
app.use(express.json());
app.use(morgan('combined'));
app.use(loggingMiddleware);

// ─── Rate Limiting ─────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,
  message: { error: 'Too many requests, please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many auth attempts.' },
});
app.use(globalLimiter);
app.use('/api/auth', authLimiter);

// ─── Service Registry ─────────────────────────────────────────────────────────
const SERVICE_URLS = {
  auth:         process.env.AUTH_SERVICE_URL    || 'http://localhost:8082',
  order:        process.env.ORDER_SERVICE_URL   || 'http://localhost:8081',
  etl:          process.env.ETL_SERVICE_URL     || 'http://localhost:8083',
  banking:      process.env.BANKING_SERVICE_URL || 'http://localhost:8084',
};

// ─── Proxy Routes ─────────────────────────────────────────────────────────────
const proxyOptions = (target) => ({
  target,
  changeOrigin: true,
  on: {
    error: (err, req, res) => {
      logger.error(`Proxy error for ${target}: ${err.message}`);
      res.status(502).json({ error: 'Service temporarily unavailable' });
    },
    proxyReq: (proxyReq, req) => {
      proxyReq.setHeader('X-Gateway-Request-Id', req.id || Date.now().toString());
      proxyReq.setHeader('X-Forwarded-For', req.ip);
    },
  },
});

// Public routes - no auth required
app.use('/api/auth', createProxyMiddleware(proxyOptions(SERVICE_URLS.auth)));

// Protected routes - require JWT
app.use('/api/orders',  authMiddleware, createProxyMiddleware(proxyOptions(SERVICE_URLS.order)));
app.use('/api/etl',     authMiddleware, createProxyMiddleware(proxyOptions(SERVICE_URLS.etl)));
app.use('/api/banking', authMiddleware, createProxyMiddleware(proxyOptions(SERVICE_URLS.banking)));

// ─── Health & Info ─────────────────────────────────────────────────────────────
app.use('/api', routes);

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`);
  logger.info(`Services: ${JSON.stringify(SERVICE_URLS)}`);
});

module.exports = app;
