// logger.js
const { createLogger, transports, format } = require("winston");

const logger = createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: format.combine(
    format.colorize(),
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    // P1 fix: was printing timestamp twice and omitting level
    format.printf(
      ({ timestamp, level, message }) => `${timestamp} [${level}] ${message}`,
    ),
  ),
  transports: [new transports.Console()],
});

module.exports = logger;
