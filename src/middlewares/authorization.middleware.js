// authorization.middleware.js
const User = require("../models/user.model");
const Role = require("../models/role.model");
const { UnauthorizedError, ForbiddenError } = require("../utils/errors"); // ForbiddenError was missing
const { verifyToken } = require("../utils/jwt.helper");

exports.tokensValidityCheck = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, tokenFromHeader] = authHeader.split(" ");
  const tokenFromCookie = req.cookies?.access_token;
  try {
    const token =
      scheme === "Bearer" && tokenFromHeader
        ? tokenFromHeader
        : tokenFromCookie;
    if (!token) {
      throw new UnauthorizedError("No token provided");
    }
    const decodedToken = await verifyToken(token);
    req.userId = decodedToken.id;
    next();
  } catch (error) {
    const message =
      error.name === "TokenExpiredError"
        ? "Access token expired"
        : "Invalid token";
    // Pass a new error so the original jwt error isn't leaked to the client
    next(new UnauthorizedError(message));
  }
};

exports.isUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) return next(new UnauthorizedError("User not found"));
    const roles = await Role.find({ _id: { $in: user.roles } }).lean();
    for (const role of roles) {
      if (role.roleName === "user") return next(); // return — don't fall through
    }
    next(new ForbiddenError("User privilege required"));
  } catch (error) {
    next(error);
  }
};

exports.isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) return next(new UnauthorizedError("User not found"));
    const roles = await Role.find({ _id: { $in: user.roles } }).lean();
    for (const role of roles) {
      if (role.roleName === "admin") return next(); // return — don't fall through
    }
    next(new ForbiddenError("Admin privilege required"));
  } catch (error) {
    next(error);
  }
};
