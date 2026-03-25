// cors.middleware.js
const cors = require("cors");

const ACCEPTED_ORIGINS = [
  "http://localhost:8080",
  "http://localhost:5173",
  "http://localhost:5000",
];

const corsMiddleware = ({ acceptedOrigins = ACCEPTED_ORIGINS } = {}) =>
  cors({
    origin: (origin, callback) => {
      if (acceptedOrigins.includes(origin) || !origin) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  });

module.exports = corsMiddleware;
