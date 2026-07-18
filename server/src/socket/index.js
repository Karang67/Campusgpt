import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import logger from "../utils/logger.js";

let io = null;

/**
 * Initialize Socket.io server
 * @param {import("http").Server} httpServer
 */
export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // Middleware: authenticate socket connection
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(" ")[1];
    if (!token) {
      return next(new Error("Unauthorized: no token"));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Unauthorized: invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user?.id;
    const userRole = socket.user?.role;

    logger.info(`🔌 Socket connected: ${userId} [${userRole}]`);

    // Join personal room
    socket.join(`user:${userId}`);

    // Join role room
    socket.join(`role:${userRole}`);

    // Join department room if available
    if (socket.user?.department) {
      socket.join(`dept:${socket.user.department}`);
    }

    socket.on("disconnect", () => {
      logger.info(`🔌 Socket disconnected: ${userId}`);
    });

    socket.on("error", (err) => {
      logger.error(`Socket error [${userId}]: ${err.message}`);
    });
  });

  logger.info("✅ Socket.io initialized");
  return io;
};

/**
 * Get the Socket.io instance
 * @returns {import("socket.io").Server}
 */
export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
};

/**
 * Emit to a specific user
 * @param {string} userId
 * @param {string} event
 * @param {*} data
 */
export const emitToUser = (userId, event, data) => {
  if (!io) return;
  io.to(`user:${userId}`).emit(event, data);
};

/**
 * Emit to all users of a role
 * @param {string} role
 * @param {string} event
 * @param {*} data
 */
export const emitToRole = (role, event, data) => {
  if (!io) return;
  io.to(`role:${role}`).emit(event, data);
};

/**
 * Emit to all users in a department
 * @param {string} deptId
 * @param {string} event
 * @param {*} data
 */
export const emitToDepartment = (deptId, event, data) => {
  if (!io) return;
  io.to(`dept:${deptId}`).emit(event, data);
};

/**
 * Broadcast to all connected users
 * @param {string} event
 * @param {*} data
 */
export const broadcast = (event, data) => {
  if (!io) return;
  io.emit(event, data);
};

export const emitToAll = broadcast;

