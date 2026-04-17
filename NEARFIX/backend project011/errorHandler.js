/* ============================================================
   middleware/errorHandler.js
   Global Error Handler & 404 Handler
   ============================================================ */

/* ── 404 Not Found ── */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/* ── Global Error Handler ── */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // SQLite unique constraint violation
  if (err.message && err.message.includes('UNIQUE constraint failed')) {
    statusCode = 409;
    const field = err.message.split('.')[1] || 'field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') { statusCode = 401; message = 'Invalid token.'; }
  if (err.name === 'TokenExpiredError') { statusCode = 401; message = 'Token has expired.'; }

  // Development: show stack trace
  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  };

  console.error(`[${statusCode}] ${req.method} ${req.path} - ${message}`);
  res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
