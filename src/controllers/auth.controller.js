// auth.controller.js
const {
  signin,
  signup,
  refreshTheToken, // renamed from refresh_the_token
  logout,
} = require("../services/auth.service");
const { setRefreshCookie } = require("../utils/jwt.helper");

const signupHandler = async (req, res, next) => {
  try {
    const { name, email, password, roles } = req.body;
    const registeredUser = await signup({ user: { name, email, password }, roles });
    const userObject = registeredUser.toObject();
    delete userObject.password;
    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userObject,
    });
  } catch (error) {
    next(error);
  }
};

const signinHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const authenticatedUser = await signin({
      email,
      password,
      metadata: {
        userAgent: req.headers["user-agent"],
        ip: req.ip,
      },
    });
    setRefreshCookie(res, authenticatedUser.refreshToken);
    const { refreshToken: _removed, ...responseData } = authenticatedUser;
    return res.status(200).json({
      success: true,
      message: "User signed in successfully",
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

const refreshTheTokenHandler = async (req, res, next) => {
  try {
    // P0 fix: removed console.log(req)
    const token = req.cookies?.refresh_token;
    const resultTokens = await refreshTheToken({
      token,
      metadata: { userAgent: req.headers["user-agent"], ip: req.ip },
    });
    setRefreshCookie(res, resultTokens.refreshToken);
    return res.status(200).json({
      success: true,
      message: "Access token refreshed successfully",
      data: { accessToken: resultTokens.accessToken },
    });
  } catch (error) {
    next(error);
  }
};

const logoutHandler = async (req, res, next) => {
  try {
    const token = req.cookies?.refresh_token;
    await logout({ token });
    res.clearCookie("refresh_token", { path: "/api/v1/auth/refresh" });
    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signinHandler,
  signupHandler,
  refreshTheTokenHandler,
  logoutHandler,
};
