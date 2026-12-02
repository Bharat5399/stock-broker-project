const config = require("../config");

// Any request that matched no route
function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

/**
 * One place that turns every error into a clean JSON response.
 * Express 5 sends errors thrown inside async controllers here automatically.
 * Details are logged on the server, never leaked to the client.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Errors we raised on purpose (AppError)
  if (err.name === "AppError") {
    return res.status(err.status).json({ message: err.message });
  }
  // Bad JSON / body too large (from express.json)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON in request body." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Request body is too large." });
  }
  // Mongoose: invalid data / bad id / duplicate
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: "Invalid data supplied." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: "That record already exists." });
  }

  if (!config.IS_TEST) console.error("Unexpected error:", err);
  return res.status(500).json({ message: "Something went wrong on our side." });
}

module.exports = { notFound, errorHandler };
