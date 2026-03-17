const express = require('express');
const router = express.Router();
const axios = require('axios');

const SERVICE_URLS = {
  auth:    process.env.AUTH_SERVICE_URL    || 'http://localhost:8082',
  order:   process.env.ORDER_SERVICE_URL   || 'http://localhost:8081',
  etl:     process.env.ETL_SERVICE_URL     || 'http://localhost:8083',
  banking: process.env.BANKING_SERVICE_URL || 'http://localhost:8084',
};

// Gateway health check
router.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    service: 'API Gateway',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

// Aggregated health of all downstream services
router.get('/health/services', async (req, res) => {
  const checks = await Promise.allSettled(
    Object.entries(SERVICE_URLS).map(async ([name, url]) => {
      try {
        const response = await axios.get(`${url}/actuator/health`, { timeout: 3000 });
        return { name, status: response.data.status, url };
      } catch {
        return { name, status: 'DOWN', url };
      }
    })
  );

  const results = checks.map(r => r.value || r.reason);
  const allUp = results.every(r => r.status === 'UP');

  res.status(allUp ? 200 : 207).json({
    gateway: 'UP',
    services: results,
    timestamp: new Date().toISOString(),
  });
});

// Gateway info
router.get('/info', (req, res) => {
  res.json({
    name: 'API Gateway',
    description: 'Central routing gateway for all backend microservices',
    author: 'Venkata Sri Sai Satya Varun Bandi',
    routes: {
      '/api/auth/**':    SERVICE_URLS.auth    + ' (public)',
      '/api/orders/**':  SERVICE_URLS.order   + ' (protected)',
      '/api/etl/**':     SERVICE_URLS.etl     + ' (protected)',
      '/api/banking/**': SERVICE_URLS.banking + ' (protected)',
    },
  });
});

module.exports = router;
