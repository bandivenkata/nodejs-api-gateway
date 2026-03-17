const { v4: uuidv4 } = require('uuid');

module.exports = (req, res, next) => {
  req.id = uuidv4();
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logger = req.app.locals.logger;
    logger.info({
      requestId: req.id,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      user: req.user?.sub || 'anonymous',
    });
  });

  next();
};
