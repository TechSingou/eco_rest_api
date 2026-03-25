// product.routes.js
const express = require("express");
const productRouter = express.Router();
const {
  newProductFieldsValidator,
  validationResultCheck,
} = require("../middlewares/validation.middleware");
const productController = require("../controllers/product.controller");
const auth = require("../middlewares/authorization.middleware");

// ─── Public read routes ───────────────────────────────────────────────────────
productRouter.get("/", productController.allProducts);
productRouter.get("/:productId", productController.productById);

// ─── Protected write routes (admin only) ─────────────────────────────────────
productRouter.post(
  "/",
  auth.tokensValidityCheck,
  auth.isAdmin,
  newProductFieldsValidator,
  validationResultCheck,
  productController.newProduct,
);

productRouter.patch(
  "/:productId",
  auth.tokensValidityCheck,
  auth.isAdmin,
  productController.updateProduct,
);

productRouter.delete(
  "/:productId",
  auth.tokensValidityCheck,
  auth.isAdmin,
  productController.softDelete,
);

module.exports = productRouter;
