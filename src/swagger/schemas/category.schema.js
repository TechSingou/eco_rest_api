// category.schema.js
module.exports = {
  Category: {
    type: "object",
    properties: {
      _id: {
        type: "string",
        expample: "6975057be4c1a0722201cafa",
      },
      name: {
        type: "string",
        example: "Electronics",
      },
      slug: {
        type: "string",
        example: "electronics",
      },
      description: {
        type: "string",
        example: "The description of electronics category",
      },
      parent: {
        type: "string",
        nullable: true,
      },
      status: {
        type: "boolean",
        example: true,
      },
    },
    required: ["name", "slug"],
    examples: [
      {
        name: "Clothing",
        slug: "clothing",
        description: "Clothing category description",
      },
      {
        name: "Men",
        slug: "men",
        description: "Men category description",
        parent: null,
      },
    ],
  },
};
