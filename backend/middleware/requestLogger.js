/**
 * Global request logger middleware.
 * Logs HTTP method, request path, status code, and response duration in milliseconds.
 */
const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startTime) / 1e6;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} - ${durationMs.toFixed(2)}ms`
    );
  });

  next();
};

export default requestLogger;
