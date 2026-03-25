// app.js
const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
const corsMiddleware = require("./middlewares/cors.middleware");
const errorHandlerMiddleware = require("./middlewares/error.middleware");
const authRouter = require("./routes/auth.routes");
const categoryRouter = require("./routes/category.routes");
const productRouter = require("./routes/product.routes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");

const app = express();

// ─── Security middleware ─────────────────────────────────────────────────────
app.use(helmet());
app.use(corsMiddleware());

// ─── Rate limiters ───────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});

// ─── General middleware ──────────────────────────────────────────────────────
app.use(express.json());
app.use(compression());
app.use(cookieParser());

// Add this BEFORE mongoSanitize() ==> Refine req.query to be writable, so that we can modify it in controllers if needed
app.use((req, res, next) => {
  Object.defineProperty(req, "query", {
    value: { ...req.query },
    writable: true,
    configurable: true,
    enumerable: true,
  });
  next();
});

// Prevent MongoDB operator injection ($gt, $where, etc.) in body/query/params
app.use(mongoSanitize());

// Morgan: dev-only request logging (it is in devDependencies)
if (process.env.NODE_ENV !== "production") {
  const morgan = require("morgan");
  app.use(morgan("dev"));
}

// ─── Swagger docs ────────────────────────────────────────────────────────────
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { explorer: true }),
);

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/v1/auth", authLimiter, authRouter);
app.use("/api/v1/categories", apiLimiter, categoryRouter);
app.use("/api/v1/products", apiLimiter, productRouter);

// ─── Global error handler ────────────────────────────────────────────────────
app.use(errorHandlerMiddleware);

module.exports = app;
