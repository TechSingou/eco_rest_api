// product.service.js
const Product = require("../models/product.model");
const Category = require("../models/category.model");
const { BadRequestError, NotFoundError } = require("../utils/errors");

exports.allProducts = async ({ page = 1, limit = 20 } = {}) => {
  // P1 fix: paginated — was an unbounded find()
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    Product.find({ status: true }).skip(skip).limit(limit).lean(),
    Product.countDocuments({ status: true }),
  ]);
  return { data, total, page, pages: Math.ceil(total / limit) };
};

exports.productById = async ({ productId }) => {
  const foundProduct = await Product.findOne({ _id: productId, status: true });
  if (!foundProduct) throw new NotFoundError("Product not found.");
  return foundProduct;
};

exports.newProduct = async ({ newProd }) => {
  const foundProduct = await Product.findOne({
    name: newProd.name,
    status: true,
  }).lean();
  if (foundProduct) {
    throw new BadRequestError("A product with this name already exists.");
  }
  await validateLeafCategory(newProd.categoryId);
  // P1 fix: removed `newProd.parent = newProd.categoryId` — Product schema has no parent field
  return new Product({ ...newProd }).save();
};

async function validateLeafCategory(categoryId) {
  const [categoryExists, hasChildren] = await Promise.all([
    Category.exists({ _id: categoryId }),
    Category.exists({ parent: categoryId }),
  ]);
  if (!categoryExists) {
    throw new BadRequestError("Category not found.");
  }
  if (hasChildren) {
    throw new BadRequestError(
      "Products must be assigned to a leaf (childless) category.",
    );
  }
}

exports.updateProduct = async ({ productId, product }) => {
  const existingProduct = await Product.findOne({
    _id: productId,
    status: true,
  });
  if (!existingProduct) throw new NotFoundError("Product not found.");
  Object.keys(product).forEach((key) => {
    existingProduct[key] = product[key];
  });
  return existingProduct.save();
};

exports.softDelete = async ({ productId }) => {
  const existingProduct = await Product.findOne({
    _id: productId,
    status: true,
  });
  if (!existingProduct) throw new NotFoundError("Product not found.");
  return Product.findByIdAndUpdate(existingProduct._id, { status: false });
};
