// components.js
const categorySchema = require("./schemas/category.schema");
const productSchema = require("./schemas/product.schema");
const errorSchema = require("./schemas/error.schema");

const commonResponses = require("./responses/common.responses");
const commonParams = require("./parameters/common.params");

module.exports = {
  components: {
    schemas: {
      ...categorySchema,
      ...productSchema,
      ...errorSchema,
    },
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    responses: {
      ...commonResponses,
    },
    parameters: {
      ...commonParams,
    },
  },
};
