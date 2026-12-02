const config = require("../config");

/**
 * Basic security headers for a JSON API (a small, dependency-free version of
 * what the `helmet` package sets). To use helmet instead:
 *   npm install helmet   ->   app.use(require("helmet")())
 */
function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  // An API never needs to load scripts, images or frames.
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
  if (config.IS_PRODUCTION) {
    res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  }
  next();
}

module.exports = { securityHeaders };
