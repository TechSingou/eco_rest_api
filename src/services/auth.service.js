// auth.service.js
const bcryptjs = require("bcryptjs");
const User = require("../models/user.model");
const Role = require("../models/role.model");
const RefreshToken = require("../models/refreshToken.model");
const { UnauthorizedError, BadRequestError } = require("../utils/errors");
const {
  signAccessToken,
  createJti,
  signRefreshToken,
  persistRefreshToken,
  verifyToken,
  hashToken,
  rotateRefreshToken,
} = require("../utils/jwt.helper");

const signup = async ({ user, roles }) => {
  const foundUser = await User.findOne({ email: user.email }).lean();
  if (foundUser) {
    throw new BadRequestError(
      "This email is already in use. Please try another one.",
    );
  }
  const targetRoles = await Role.find({ roleName: { $in: roles } }).lean();
  if (targetRoles.length !== roles.length) {
    throw new BadRequestError("One or more roles are invalid.");
  }
  user.roles = targetRoles.map((role) => role._id);
  user.password = await bcryptjs.hash(user.password, 10);
  return new User({ ...user }).save();
};

const signin = async ({ email, password, metadata }) => {
  const foundUser = await User.findOne({ email }).populate("roles", "-__v");
  if (!foundUser) {
    throw new UnauthorizedError("Invalid credentials. Please try again.");
  }
  // Use async compare — compareSync blocks the event loop
  const isPasswordValid = await bcryptjs.compare(password, foundUser.password);
  if (!isPasswordValid) {
    throw new UnauthorizedError("Invalid credentials. Please try again.");
  }

  const jti = createJti();
  const refreshToken = signRefreshToken(foundUser, jti);
  await persistRefreshToken({
    user: foundUser,
    refreshToken,
    jti,
    ip: metadata.ip || "",
    userAgent: metadata.userAgent || "",
  });

  const accessToken = signAccessToken(foundUser);
  const authorities = foundUser.roles.map(
    (role) => "ROLES_" + role.roleName.toUpperCase(),
  );

  return {
    id: foundUser._id,
    name: foundUser.name,
    email: foundUser.email,
    roles: authorities,
    accessToken,
    refreshToken,
  };
};

const refreshTheToken = async ({ token, metadata }) => {
  if (!token) {
    throw new UnauthorizedError("Refresh token not provided");
  }

  // P0 fix: re-throw instead of silently swallowing the error
  let decodedToken;
  try {
    decodedToken = await verifyToken(token);
  } catch (err) {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }

  const tokenHashed = hashToken(token);
  const existingToken = await RefreshToken.findOne({
    tokenHash: tokenHashed,
    jti: decodedToken.jti,
  }).populate("user");

  if (!existingToken) {
    throw new UnauthorizedError("Refresh token not recognised");
  }

  // P0 fix: revokedAt (model field) vs revokeAt — model uses revokedAt? Let's check:
  // The model schema has `revokeAt`. We normalise to revokedAt in the model below.
  // For now we use the actual model field name: revokeAt
  if (existingToken.revokeAt) {
    throw new UnauthorizedError("Refresh token has been revoked");
  }

  // P0 fix: only compare expiresAt when it is not null (null < date is true in JS)
  if (existingToken.expiresAt && existingToken.expiresAt < new Date()) {
    throw new UnauthorizedError("Refresh token has expired");
  }

  const result = await rotateRefreshToken(
    existingToken,
    existingToken.user,
    metadata,
  );
  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  };
};

const logout = async ({ token }) => {
  if (!token) {
    throw new UnauthorizedError("Already logged out");
  }
  const tokenHash = hashToken(token);
  const foundToken = await RefreshToken.findOne({ tokenHash });
  if (foundToken && !foundToken.revokeAt) {
    foundToken.revokeAt = new Date();
    await foundToken.save();
  }
};

module.exports = {
  signin,
  signup,
  refreshTheToken,
  logout,
};
