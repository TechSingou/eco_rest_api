// config/index.js
// dotenv.config() is called in server.js before this module is loaded.
// This file only reads — it does NOT call dotenv.config() itself.

module.exports = {
  port: process.env.PORT || 3000,
  mongoURI: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtAlgorithm: process.env.ALGORITHM || "HS256",
  jwtAccessTokenExpireTime: parseInt(
    process.env.ACCESS_TOKEN_EXPIRE_TIME || "300",
    10,
  ),
  jwtRefreshTokenExpireTime: parseInt(
    process.env.REFRESH_TOKEN_EXPIRE_TIME || "604800",
    10,
  ),
};
