// index.js
const components = require("./components");
const categoryPaths = require("./paths/category.paths");
const productPaths = require("./paths/product.paths");

module.exports = {
  openapi: "3.1.0",
  info: {
    title: "Rest API Pro with all best practices and Auth system",
    description:
      "This is a rest API for managing products and Categories with authentication and role management build with Express Js",
    version: "0.1.0",
    license: {
      name: "MIT",
      url: "https://spdx.org/licenses/MIT.html",
    },
    contact: {
      name: "Singou",
      url: "singouportfolio.com",
      email: "singou@gmail.com",
    },
  },
  servers: [
    {
      url: "http://localhost:3000/api/v1",
      description: "Development server",
    },
  ],
  tags: [
    {
      name: "Categories",
      description: "Category management",
    },
    {
      name: "Products",
      description: "Product management",
    },
  ],
  security: [
    {
      bearerAuth: [],
    },
  ],
  paths: {
    ...categoryPaths,
    ...productPaths,
  },
  ...components,
};
