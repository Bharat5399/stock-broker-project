// Builds the Express app. It does not start a server or connect to the
// database, which keeps it easy to test. See index.js for start-up.
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const config = require("./config");
const { securityHeaders, docsSecurityHeaders } = require("./middleware/security");
const { requestLogger } = require("./middleware/requestLogger");
const { generalLimiter, marketLimiter } = require("./middleware/rateLimit");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { openApiSpec } = require("./docs");

const authRoutes = require("./routes/auth");
const portfolioRoutes = require("./routes/portfolio");
const orderRoutes = require("./routes/orders");
const accountRoutes = require("./routes/account");
const marketRoutes = require("./routes/market");

const app = express();

app.disable("x-powered-by");
if (config.TRUST_PROXY) app.set("trust proxy", config.TRUST_PROXY);

// -------------------- MIDDLEWARE --------------------
app.use(securityHeaders);
app.use(cors({ origin: config.ALLOWED_ORIGINS }));
app.use(express.json({ limit: "10kb" }));
if (!config.IS_TEST) app.use(requestLogger);

// -------------------- ROUTES --------------------
const health = (req, res) =>
  res.status(200).json({
    status: "ok",
    service: "axovest-api",
    uptimeSeconds: Math.round(process.uptime()),
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
app.get("/", health);
app.get("/health", health);

// API documentation: Swagger UI at /api-docs, the raw spec at /api-docs.json
app.get("/api-docs.json", (req, res) => res.json(openApiSpec));
app.use("/api-docs", docsSecurityHeaders, swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Prices are polled every few seconds, so they get their own, higher limit
app.use("/api/market", marketLimiter, marketRoutes);

app.use("/api", generalLimiter);
app.use("/api/auth", authRoutes); // register, login, me
app.use("/api", portfolioRoutes); // holdings, positions
app.use("/api/orders", orderRoutes); // list + place orders
app.use("/api/account", accountRoutes); // funds and P&L summary

// -------------------- ERRORS (must be last) --------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
