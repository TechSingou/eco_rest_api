// jwt.helper.js
const jwt = require("jsonwebtoken");
const config = require("../config/index");
const crypto = require("node:crypto");
const RefreshToken = require("../models/refreshToken.model");

const verifyToken = (token) =>
  new Promise((resolve, reject) => {
    jwt.verify(token, config.jwtSecret, (err, decoded) => {
      if (err) return reject(err);
      resolve(decoded);
    });
  });

const signAccessToken = (user) =>
  jwt.sign({ id: user._id, email: user.email }, config.jwtSecret, {
    algorithm: config.jwtAlgorithm,
    expiresIn: config.jwtAccessTokenExpireTime,
  });

const signRefreshToken = (user, jti) =>
  jwt.sign({ id: user._id.toString(), jti }, config.jwtSecret, {
    algorithm: config.jwtAlgorithm,
    expiresIn: config.jwtRefreshTokenExpireTime,
  });

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const createJti = () => crypto.randomBytes(16).toString("hex");

const persistRefreshToken = async ({ user, refreshToken, jti, ip, userAgent }) => {
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + config.jwtRefreshTokenExpireTime * 1000);
  await RefreshToken.create({
    user: user._id,
    tokenHash,
    jti,
    expiresAt,
    ip,
    userAgent,
  });
};

const setRefreshCookie = (res, refreshToken) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("refresh_token", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/api/v1/auth/refresh", // aligned with renamed route
    maxAge: config.jwtRefreshTokenExpireTime * 1000,
  });
};

const rotateRefreshToken = async (oldDoc, user, metadata) => {
  oldDoc.revokedAt = new Date();
  const newJti = createJti();
  oldDoc.replaceBy = newJti;
  await oldDoc.save();

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user, newJti);
  await persistRefreshToken({
    user,
    refreshToken: newRefreshToken,
    jti: newJti,
    ip: metadata.ip || "",
    userAgent: metadata.userAgent || "",
  });
  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

module.exports = {
  hashToken,
  createJti,
  verifyToken,
  signAccessToken,
  signRefreshToken,
  persistRefreshToken,
  setRefreshCookie,
  rotateRefreshToken,
};
