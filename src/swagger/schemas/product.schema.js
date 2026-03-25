module.exports = {
  Product: {
    type: "object",
    properties: {
      name: {
        type: "string",
        example: "iPhone 17",
      },
      slug: {
        type: "string",
        example: "iphone 17",
      },
      description: {
        type: "string",
        example: "Ultimate version of iphone",
      },
      status: {
        type: "boolean",
        example: true,
      },
      price: {
        type: "integer",
        example: "200",
      },
      stock: {
        type: "integer",
        example: "40",
      },
      categoryId: {
        type: "string",
        example: "6975057be4c1a0722201cafa",
      },
      images: {
        type: "array",
        example: ["image1.png", "image2.png", "image3.png"],
      },
      brand: {
        type: "string",
        example: "my brand",
      },
      tags: {
        type: "array",
        example: ["tag1", "tag2"],
      },
    },
    required: ["name", "slug", "price", "categoryId"],
    examples: [
      {
        name: "iPhone 17",
        slug: "iphone17",
        description: "Ultimate version of iphone",
        status: true,
        price: 100,
        stock: 20,
        categoryId: "6975057be4c1a0722201cafa",
      },
    ],
  },
};
