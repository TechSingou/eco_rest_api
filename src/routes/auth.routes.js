// auth.routes.js
const express = require("express");
const {
  signinHandler,
  signupHandler,
  refreshTheTokenHandler,
  logoutHandler,
} = require("../controllers/auth.controller");
const {
  signupFieldsValidator,
  signinFieldsValidator,
  validationResultCheck,
} = require("../middlewares/validation.middleware");

const authRouter = express.Router();

authRouter.post(
  "/signup",
  signupFieldsValidator,
  validationResultCheck,
  signupHandler,
);

authRouter.post(
  "/signin",
  signinFieldsValidator,
  validationResultCheck,
  signinHandler,
);

authRouter.post("/refresh", refreshTheTokenHandler);

authRouter.post("/logout", logoutHandler);

module.exports = authRouter;
