//error.middleware.js

const logger = require("../utils/logger");
const {
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
} = require("../utils/errors");

const errorHandler = (err, req, res, next) => {
  logger.error(err.stack);

  if (err instanceof BadRequestError) {
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message,
      status: err.statusCode || 400,
      errors: err.errors,
    });
  }

  if (err instanceof UnauthorizedError) {
    return res.status(err.statusCode || 401).json({
      success: false,
      message: err.message,
      status: err.statusCode || 401,
    });
  }

  if (err instanceof ForbiddenError) {
    return res.status(err.statusCode || 403).json({
      success: false,
      message: err.message,
      status: err.statusCode || 403,
    });
  }

  if (err instanceof NotFoundError) {
    return res.status(err.statusCode || 404).json({
      success: false,
      message: err.message,
      status: err.statusCode || 404,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(",");
    return res.status(400).json({
      success: false,
      message: err.message,
      description: `The ${field} field value already exists.`,
      status: 400,
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server Error",
    status: err.status || 500,
  });
};

module.exports = errorHandler;
