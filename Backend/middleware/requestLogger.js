// One line per request: METHOD /path status time
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    if (req.originalUrl.startsWith("/api/market")) return; // polled every few seconds
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

module.exports = { requestLogger };
