// category.routes.js
const express = require("express");
const categoryController = require("../controllers/category.controller");
const {
  newCategoryValidator,
  validationResultCheck,
} = require("../middlewares/validation.middleware");
const auth = require("../middlewares/authorization.middleware");

const categoryRouter = express.Router();

// ─── Public read routes ───────────────────────────────────────────────────────
// Products of a category
categoryRouter.get("/:categoryId/products", categoryController.allProductsOfACategory);

// Subcategories of a category
categoryRouter.get("/:categoryId/subcategories", categoryController.allSubcategoriesOfACategory);

// Category by id
categoryRouter.get("/:categoryId", categoryController.categoryById);

// All categories tree — authenticated
categoryRouter.get(
  "/",
  auth.tokensValidityCheck,
  categoryController.allCategoryTree,
);

// ─── Protected write routes (admin only) ─────────────────────────────────────
categoryRouter.post(
  "/",
  auth.tokensValidityCheck,
  auth.isAdmin,
  newCategoryValidator,
  validationResultCheck,
  categoryController.newCategory,
);

categoryRouter.patch(
  "/:categoryId",
  auth.tokensValidityCheck,
  auth.isAdmin,
  categoryController.updateCategory,
);

categoryRouter.delete(
  "/:categoryId",
  auth.tokensValidityCheck,
  auth.isAdmin,
  categoryController.deleteCategory,
);

module.exports = categoryRouter;
