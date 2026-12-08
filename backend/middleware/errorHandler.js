export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.name === 'ValidationError') {
    const firstError = Object.values(err.errors || {})[0];
    return res.status(400).json({
      success: false,
      message: firstError?.message || 'Validation failed',
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate resource conflict',
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource ID format',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500 ? 'Internal server error' : err.message || 'Request error';

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
