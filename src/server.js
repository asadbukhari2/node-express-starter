const app = require("./app");
const config = require("./core/config/env");
const logger = require("./core/utils/logger");
const prisma = require("./core/database/prisma");
const { eventBus } = require("./core/events/eventBus");

// Event listeners (example)
// Subscribe to events for cross-module communication or logging
eventBus.subscribe("user.created", async (data) => {
  logger.info("User created event received:", data);
  // Add custom logic here (e.g., send welcome email, create user profile, etc.)
});

eventBus.subscribe("user.deleted", async (data) => {
  logger.info("User deleted event received:", data);
  // Add custom logic here (e.g., cleanup user data, notify admins, etc.)
});

eventBus.subscribe("role.assigned", async (data) => {
  logger.info("Role assigned event received:", data);
  // Add custom logic here (e.g., send notification, update cache, etc.)
});

// Graceful shutdown handler
const gracefulShutdown = async (signal) => {
  logger.info(`${signal} received, starting graceful shutdown...`);

  // Close server
  server.close(async () => {
    logger.info("HTTP server closed");

    // Disconnect Prisma
    await prisma.$disconnect();
    logger.info("Database connection closed");

    // Exit process
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Handle termination signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Start server
const server = app.listen(config.port, async () => {
  logger.info(`🚀 Server running in ${config.env} mode on port ${config.port}`);
  logger.info(`📝 API available at http://localhost:${config.port}/api`);
  logger.info(`💓 Health check at http://localhost:${config.port}/api/health`);

  // Test database connection
  try {
    await prisma.$connect();
    logger.info("✅ Database connected successfully");
  } catch (error) {
    logger.error("❌ Database connection failed:", error);
    process.exit(1);
  }
});

module.exports = server;
