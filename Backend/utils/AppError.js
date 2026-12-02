// An error we expect and can explain to the user (wrong input, no funds, ...).
// The error handler turns it into a clean JSON response with this status.
class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

module.exports = AppError;
