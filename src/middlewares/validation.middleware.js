// validation.middleware.js
const { body, validationResult } = require("express-validator");
const { BadRequestError } = require("../utils/errors");

const ALLOWED_ROLES = ["user", "admin"];

const signupFieldsValidator = [
  body("name")
    .notEmpty().withMessage("Name is required.")
    .isString().withMessage("Name must be a string.")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters."),
  body("email")
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Invalid email address."),
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error("Password confirmation does not match.");
    }
    return true;
  }),
  body("roles")
    .isArray({ min: 1 }).withMessage("Roles must be a non-empty array.")
    .custom((values) => values.every((v) => ALLOWED_ROLES.includes(v.trim())))
    .withMessage(`Each role must be one of: ${ALLOWED_ROLES.join(", ")}.`),
];

const signinFieldsValidator = [
  body("email")
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Invalid email address."),
  body("password")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters."),
];

const newProductFieldsValidator = [
  body("name")
    .notEmpty().withMessage("Name is required.")
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters."),
  body("slug")
    .notEmpty().withMessage("Slug is required."),
  body("categoryId")
    .notEmpty().withMessage("Category ID is required."),
  body("price")
    .optional()
    .isFloat({ min: 0 }).withMessage("Price must be a positive number."),
  body("stock")
    .optional()
    .isInt({ min: 0 }).withMessage("Stock must be a non-negative integer."),
];

const newCategoryValidator = [
  body("name")
    .notEmpty().withMessage("Name is required."),
  body("slug")
    .notEmpty().withMessage("Slug is required."),
];

const validationResultCheck = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const validationErrors = errors.array().map((err) => err.msg);
    return next(new BadRequestError("Validation failed.", validationErrors));
  }
  next();
};

module.exports = {
  signupFieldsValidator,
  signinFieldsValidator,
  newProductFieldsValidator,
  newCategoryValidator,
  validationResultCheck,
};
