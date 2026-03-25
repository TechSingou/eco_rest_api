// category.controller.js
const categoryService = require("../services/category.service");

exports.allCategoryTree = async (req, res, next) => {
  try {
    const categories = await categoryService.categoryTree();
    return res.status(200).json({
      success: true,
      message: "Categories retrieved successfully.",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

exports.categoryById = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const fetchedCategory = await categoryService.categoryById({ categoryId });
    return res.status(200).json({
      success: true,
      message: "Category retrieved successfully.",
      data: fetchedCategory,
    });
  } catch (error) {
    next(error);
  }
};

exports.newCategory = async (req, res, next) => {
  try {
    const category = {
      name: req.body.name,
      slug: req.body.slug,
      description: req.body.description || "",
      status: req.body.status ?? true,
      parent: req.body.parent || null,
    };
    const createdCategory = await categoryService.newCategory({ category });
    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      data: createdCategory,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    // P2 fix: now accepts flat body (same pattern as updateProduct)
    const updatedCategory = await categoryService.updateCategory({
      categoryId,
      category: req.body,
    });
    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      data: updatedCategory,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    await categoryService.softDeleteCategory({ categoryId });
    // P2 fix: 204 must have no body
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

exports.allSubcategoriesOfACategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const subcategories = await categoryService.allSubcategoriesOfACategory({
      categoryId,
    });
    return res.status(200).json({
      success: true,
      message: "Subcategories retrieved successfully.",
      data: subcategories,
    });
  } catch (error) {
    next(error);
  }
};

exports.allProductsOfACategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const products = await categoryService.allProductsOfCategory({ categoryId });
    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully.",
      data: products,
    });
  } catch (error) {
    next(error);
  }
};
