const jwt = require("jsonwebtoken");
const config = require("../config");
const AppError = require("../utils/AppError");

/**
 * Protects a route. The client must send:
 *   Authorization: Bearer <token>
 * On success, the logged-in user's id is available as `req.userId`.
 */
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new AppError("Please log in to continue.", 401);
  }
  if (!config.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing"); // our fault -> 500
  }

  try {
    const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ["HS256"] });
    req.userId = payload.userId;
  } catch (error) {
    throw new AppError("Session expired. Please log in again.", 401);
  }
  next();
}

module.exports = { requireAuth };
