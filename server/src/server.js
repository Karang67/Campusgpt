import "dotenv/config";
import http from "http";
import app from "./app.js";
import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { connectCloudinary } from "./config/cloudinary.js";
import logger from "./utils/logger.js";
import { initSocket } from "./socket/index.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("[SERVER] Starting CampusGPT Server initialization...");
    // Connect to MongoDB
    await connectDB();
    console.log("[SERVER] MongoDB connected successfully.");

    // Connect to Redis (non-blocking, non-fatal)
    connectRedis().catch((err) => logger.warn(`Redis init ignored: ${err.message}`));

    // Configure Cloudinary
    connectCloudinary();

    // Create HTTP server
    const server = http.createServer(app);

    // Initialize Socket.io
    initSocket(server);

    // Start listening
    server.listen(PORT, () => {
      console.log(`🚀 CampusGPT Server running on port ${PORT} [${process.env.NODE_ENV}]`);
      logger.info(`🚀 CampusGPT Server running on port ${PORT} [${process.env.NODE_ENV}]`);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal) => {
      logger.info(`${signal} received. Starting graceful shutdown...`);
      server.close(() => {
        logger.info("HTTP server closed.");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));

    // Unhandled promise rejections
    process.on("unhandledRejection", (reason, promise) => {
      logger.error("Unhandled Rejection at:", promise, "reason:", reason);
    });

    // Uncaught exceptions
    process.on("uncaughtException", (err) => {
      logger.error("Uncaught Exception:", err);
      gracefulShutdown("uncaughtException");
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
