/**
 * Simple in-memory rate limiter (fixed window, per IP).
 *
 * Good for one server instance. With several instances you would use a shared
 * store such as Redis, or the `express-rate-limit` package with a Redis store.
 */
function createRateLimiter({
  windowMs,
  max,
  message = "Too many requests. Please try again later.",
  skipSuccessful = false, // only count failed (status >= 400) requests
  now = Date.now, // injectable clock, for tests
}) {
  const hits = new Map(); // ip -> { count, resetAt }

  // Forget expired entries so memory cannot grow forever.
  const cleaner = setInterval(() => {
    const t = now();
    for (const [key, entry] of hits) if (entry.resetAt <= t) hits.delete(key);
  }, windowMs);
  cleaner.unref(); // never keep the process alive just for this timer

  return function rateLimit(req, res, next) {
    const key = req.ip || "unknown";
    const t = now();

    let entry = hits.get(key);
    if (!entry || entry.resetAt <= t) {
      entry = { count: 0, resetAt: t + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil((entry.resetAt - t) / 1000)));

    if (skipSuccessful) {
      res.on("finish", () => {
        if (res.statusCode < 400 && entry.count > 0) entry.count -= 1;
      });
    }

    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - t) / 1000)));
      return res.status(429).json({ message });
    }
    next();
  };
}

// Ready-made limiters used by the app
const minutes = (n) => n * 60 * 1000;

const generalLimiter = createRateLimiter({ windowMs: minutes(15), max: 1500 });
const marketLimiter = createRateLimiter({ windowMs: minutes(1), max: 300 });
const orderLimiter = createRateLimiter({
  windowMs: minutes(1),
  max: 60,
  message: "You are placing orders too quickly. Please slow down.",
});
const loginLimiter = createRateLimiter({
  windowMs: minutes(15),
  max: 10,
  skipSuccessful: true,
  message: "Too many failed login attempts. Please try again in 15 minutes.",
});
const registerLimiter = createRateLimiter({
  windowMs: minutes(60),
  max: 10,
  message: "Too many accounts created from this network. Please try again later.",
});

module.exports = {
  createRateLimiter,
  generalLimiter,
  marketLimiter,
  orderLimiter,
  loginLimiter,
  registerLimiter,
};
