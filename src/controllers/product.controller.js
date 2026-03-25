// product.controller.js
const productService = require("../services/product.service");

exports.allProducts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const result = await productService.allProducts({ page, limit });
    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully.",
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

exports.productById = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await productService.productById({ productId });
    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully.",
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.newProduct = async (req, res, next) => {
  try {
    const newProduct = {
      name: req.body.name,
      slug: req.body.slug,
      description: req.body.description || "",
      status: req.body.status ?? true,
      price: req.body.price ?? 0,
      stock: req.body.stock ?? 0,
      categoryId: req.body.categoryId,
      images: req.body.images || [],
      brand: req.body.brand || "",
      tags: req.body.tags || [],
    };
    const createdProduct = await productService.newProduct({ newProd: newProduct });
    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      data: createdProduct,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const updatedProduct = await productService.updateProduct({
      productId,
      product: req.body,
    });
    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      data: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

exports.softDelete = async (req, res, next) => {
  try {
    const { productId } = req.params;
    await productService.softDelete({ productId });
    // P2 fix: 204 must have no body
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};
