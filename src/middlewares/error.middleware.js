const HttpError = require('../utils/http-error');

function notFound(req, res, next) {
  next(new HttpError(404, 'Route not found'));
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const wantsJson = req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/content/live') || req.accepts(['html', 'json']) === 'json';

  if (wantsJson) {
    return res.status(status).json({
      success: false,
      message: err.message || 'Internal server error',
      details: err.details || undefined
    });
  }

  return res.status(status).render('error', {
    title: 'Error',
    message: err.message || 'Internal server error',
    status,
    user: req.user || null
  });
}

module.exports = { notFound, errorHandler };
