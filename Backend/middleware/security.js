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

// Swagger UI (/api-docs) is a small web page, so unlike the JSON API it must be
// allowed to load its own scripts, styles and images.
function docsSecurityHeaders(req, res, next) {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:",
  );
  next();
}

module.exports = { securityHeaders, docsSecurityHeaders };
