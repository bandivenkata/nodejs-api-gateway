module.exports = (err, req, res, next) => {
  const logger = req.app.locals.logger;
  logger.error({
    requestId: req.id,
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: status === 500 ? 'An unexpected error occurred' : err.message,
    requestId: req.id,
    timestamp: new Date().toISOString(),
  });
};
