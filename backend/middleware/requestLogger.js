const requestLogger = (req, res, next) => {
  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedMs = Math.round(
      Number(process.hrtime.bigint() - startTime) / 1e6
    );
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMs}ms]`
    );
  });

  next();
};

export default requestLogger;
