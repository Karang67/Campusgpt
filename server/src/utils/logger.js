import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { combine, timestamp, printf, colorize, errors } = winston.format;

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const transports = [
  new winston.transports.Console({
    format: combine(colorize(), timestamp({ format: "HH:mm:ss" }), logFormat),
  }),
  new DailyRotateFile({
    filename: path.join(__dirname, "../../logs/error-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    level: "error",
    maxFiles: "14d",
    format: combine(timestamp(), errors({ stack: true }), logFormat),
  }),
  new DailyRotateFile({
    filename: path.join(__dirname, "../../logs/combined-%DATE%.log"),
    datePattern: "YYYY-MM-DD",
    maxFiles: "7d",
    format: combine(timestamp(), errors({ stack: true }), logFormat),
  }),
];

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: combine(timestamp(), errors({ stack: true }), logFormat),
  transports,
  exitOnError: false,
});

export default logger;
