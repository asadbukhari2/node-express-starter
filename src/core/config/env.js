const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

const config = {
  // Application
  env: process.env.NODE_ENV || "development",
  port: process.env.PORT || 3000,
  appName: process.env.APP_NAME || "backend-application-starter",

  // Database
  database: {
    url: process.env.DATABASE_URL,
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },

  // Security
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },

  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(",")
      : ["http://localhost:3000"],
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || "info",
    file: process.env.LOG_FILE || "logs/app.log",
    errorFile: process.env.LOG_ERROR_FILE || "logs/error.log",
  },

  mailerEnv: {
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },

  // Future Kafka Configuration
  // kafka: {
  //   brokers: process.env.KAFKA_BROKERS
  //     ? process.env.KAFKA_BROKERS.split(",")
  //     : ["localhost:9092"],
  //   clientId: process.env.KAFKA_CLIENT_ID || "backend-app",
  //   groupId: process.env.KAFKA_GROUP_ID || "backend-group",
  // },
};

// Validate required environment variables
const requiredEnvVars = ["DATABASE_URL", "JWT_SECRET", "JWT_REFRESH_SECRET"];

requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
});

module.exports = config;
