require("dotenv").config();

const NODE_ENV = process.env.NODE_ENV || "development";

const DEFAULT_ORIGINS = ["http://localhost:3000", "http://localhost:3001", "http://localhost:5173"];

// "1" -> trust one proxy hop (Render, Railway, Heroku...). Needed so rate
// limiting sees the real visitor IP instead of the proxy's.
function parseTrustProxy(value) {
  if (!value) return false;
  if (/^\d+$/.test(value)) return Number(value);
  return value === "true";
}

module.exports = {
  NODE_ENV,
  IS_PRODUCTION: NODE_ENV === "production",
  IS_TEST: NODE_ENV === "test",
  PORT: Number(process.env.PORT) || 3002,
  TRUST_PROXY: parseTrustProxy(process.env.TRUST_PROXY),

  // read lazily so tests can set them after this file is loaded
  get MONGO_URL() {
    return process.env.MONGO_URL;
  },
  get JWT_SECRET() {
    return process.env.JWT_SECRET;
  },
  JWT_EXPIRES_IN: "1d",

  // Frontend addresses allowed to call this API (CORS)
  get ALLOWED_ORIGINS() {
    const extra = (process.env.CLIENT_ORIGINS || "")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    return [...DEFAULT_ORIGINS, ...extra];
  },

  // Trading rules
  START_FUNDS: 100000, // virtual cash for every new account
  MAX_ORDER_QTY: 10000,
  LIMIT_PRICE_BAND: 0.2, // a limit price must be within 20% of the current price
  MATCH_INTERVAL_MS: 3000, // how often pending limit orders are checked
  MAX_TOP_UP: 500000, // per "add funds" request
  MAX_TOTAL_FUNDS: 5000000, // cap for a demo account
};

// Called once at start-up: fail fast with a clear message.
module.exports.validateEnv = function validateEnv() {
  const missing = ["MONGO_URL", "JWT_SECRET"].filter((k) => !process.env[k]);
  if (missing.length) {
    throw new Error(`Missing ${missing.join(", ")} in Backend/.env (see .env.example)`);
  }
  if (module.exports.IS_PRODUCTION && process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters in production");
  }
};
