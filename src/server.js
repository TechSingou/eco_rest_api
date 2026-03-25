// server.js — application entry point
// dotenv must be the very first call so all modules read env vars correctly
require("dotenv").config();

const http = require("node:http");
const app = require("./app");
const logger = require("./utils/logger");
const { port } = require("./config/index");
const connectDB = require("./config/db.config");

const PORT = normalizePort(port);

const server = http.createServer(app);

(async () => {
  await connectDB();
})();

server.listen(PORT);
server.on("error", onError);
server.on("listening", onListening);

// ─── Helpers ────────────────────────────────────────────────────────────────

function normalizePort(val) {
  const port = parseInt(val, 10);
  if (isNaN(port)) return val;   // named pipe
  if (port > 0) return port;     // port number
  return false;
}

function onError(err) {
  if (err.syscall !== "listen") throw err;
  const bind = typeof PORT === "string" ? "pipe " + PORT : "port " + PORT;
  switch (err.code) {
    case "EACCES":
      logger.error(`${bind} requires elevated privileges`);
      process.exit(1);
      break;
    case "EADDRINUSE":
      logger.error(`${bind} is already in use`);
      process.exit(1);
      break;
    default:
      throw err;
  }
}

function onListening() {
  const addr = server.address();
  const bind =
    typeof addr === "string" ? `pipe ${addr}` : `port ${addr.port}`;
  logger.info(`Server listening on ${bind} [${process.env.NODE_ENV}]`);
}
