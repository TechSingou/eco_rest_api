// common.params.js
module.exports = {
  CategoryIdParam: {
    name: "categoryId",
    in: "path",
    required: true,
    description: "Category unique identifier",
    schema: {
      type: "string",
      example: "6975057be4c1a0722201cafa",
    },
  },
  ParentCategoryQuery: {
    name: "parent",
    in: "query",
    required: false,
    description: "Filter categories by parent category ID",
    schema: {
      type: "string",
      example: "6975057be4c1a0722201cafa",
    },
  },
  ProductIdParam: {
    name: "productId",
    in: "path",
    required: true,
    description: "Product unique identifier",
    schema: {
      type: "string",
      example: "6975057be4c1a0722201cafa",
    },
  },
  StatusQuery: {
    name: "status",
    in: "query",
    required: false,
    description: "Filter by active/inactive categories",
    schema: {
      type: "boolean",
      example: true,
    },
  },
};
