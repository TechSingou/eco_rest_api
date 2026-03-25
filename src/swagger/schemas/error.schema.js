// src/swagger/schemas/error.schema.js
module.exports = {
  ErrorResponse: {
    type: "object",
    properties: {
      success: {
        type: "boolean",
        example: false,
      },
      message: {
        type: "string",
        example: "Resource not found",
      },
      statusCode: {
        type: "integer",
        example: 404,
      },
      errors: {
        type: "array",
        items: {
          type: "object",
          properties: {
            field: {
              type: "string",
              example: "name",
            },
            message: {
              type: "string",
              example: "Name is required",
            },
          },
        },
      },
    },
  },
};
