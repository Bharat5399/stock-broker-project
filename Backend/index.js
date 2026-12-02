// Entry point: connect to MongoDB, then start listening.
const mongoose = require("mongoose");
const config = require("./config");
const app = require("./app");

async function startServer() {
  try {
    config.validateEnv();

    await mongoose.connect(config.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB connected successfully!");

    const server = app.listen(config.PORT, () => {
      console.log(`Axovest API listening on port ${config.PORT} (${config.NODE_ENV})`);
    });

    // Shut down cleanly (Ctrl+C, or the host restarting the app)
    const shutdown = (signal) => {
      console.log(`${signal} received, shutting down...`);
      server.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10000).unref(); // safety net
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Server startup error:", error.message);
    process.exit(1);
  }
}

mongoose.connection.on("disconnected", () => console.error("MongoDB disconnected!"));

startServer();
