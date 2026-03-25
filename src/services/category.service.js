// category.service.js
const Category = require("../models/category.model");
const Product = require("../models/product.model");
const { NotFoundError, BadRequestError } = require("../utils/errors");

exports.categoryTree = async () => {
  // P1 fix: no longer swallows original error — lets it propagate naturally
  const categories = await Category.find({ status: true }).lean();
  const catMap = new Map();
  categories.forEach((cat) => {
    catMap.set(cat._id.toString(), {
      _id: cat._id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      status: cat.status,
      children: [],
    });
  });

  const catTree = [];
  categories.forEach((c) => {
    const node = catMap.get(c._id.toString());
    if (c.parent) {
      catMap.get(c.parent.toString())?.children.push(node);
    } else {
      catTree.push(node);
    }
  });

  const markLeaf = (nodes) => {
    nodes.forEach((n) => {
      n.isLeaf = n.children.length === 0;
      markLeaf(n.children);
    });
  };
  markLeaf(catTree);
  return catTree;
};

exports.categoryById = async ({ categoryId }) => {
  const category = await Category.findOne({ _id: categoryId, status: true });
  if (!category) throw new NotFoundError("Category not found.");
  return category;
};

exports.newCategory = async ({ category }) => {
  const foundCategory = await Category.findOne({
    name: category.name,
    status: true,
  }).lean();
  if (foundCategory) {
    throw new BadRequestError("A category with this name already exists.");
  }
  if (category.parent && !(await Category.exists({ _id: category.parent }))) {
    throw new NotFoundError("Parent category not found.");
  }
  return new Category({ ...category }).save();
};

exports.updateCategory = async ({ categoryId, category }) => {
  const foundCategory = await Category.findOne({
    _id: categoryId,
    status: true,
  });
  if (!foundCategory) throw new NotFoundError("Category not found.");
  Object.keys(category).forEach((key) => {
    foundCategory[key] = category[key];
  });
  return foundCategory.save();
};

exports.softDeleteCategory = async function softDeleteCategory({ categoryId }) {
  const foundCategory = await Category.findOne({
    _id: categoryId,
    status: true,
  }).lean();
  if (!foundCategory) throw new NotFoundError("Category not found.");

  const subcategories = await Category.find({
    parent: categoryId,
    status: true,
  }).lean();

  if (subcategories.length === 0) {
    // Leaf — also soft-delete its products
    await Product.updateMany({ categoryId, status: true }, { status: false });
  } else {
    // Recursively delete children first
    for (const subcat of subcategories) {
      await exports.softDeleteCategory({ categoryId: subcat._id });
    }
  }

  await Category.findByIdAndUpdate(foundCategory._id, { status: false });
};

exports.allSubcategoriesOfACategory = async ({ categoryId }) => {
  return Category.find({ parent: categoryId, status: true }).lean();
};

exports.allProductsOfCategory = async ({ categoryId }) => {
  if (!(await Category.exists({ _id: categoryId }))) {
    throw new NotFoundError("Category not found.");
  }
  return Product.find({ categoryId, status: true }).lean();
};
