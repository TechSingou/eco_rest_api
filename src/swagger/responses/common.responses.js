module.exports = {
  Success: {
    description: "Operation successful",
  },
  BadRequest: {
    description: "Bad request",
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/ErrorResponse",
        },
        example: {
          success: false,
          message: "Invalid request data",
          statusCode: 400,
        },
      },
    },
  },
  Unauthorized: {
    description: "Unauthorized",
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/ErrorResponse",
        },
        example: {
          success: false,
          message: "Authentication required",
          statusCode: 401,
        },
      },
    },
  },
  Forbidden: {
    description: "Forbidden",
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/ErrorResponse",
        },
        example: {
          success: false,
          message: "You do not have permission to perform this action",
          statusCode: 403,
        },
      },
    },
  },
  NotFound: {
    description: "Category not found",
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/ErrorResponse",
        },
        example: {
          success: false,
          message: "Category not found",
          statusCode: 404,
        },
      },
    },
  },
  InternalServerError: {
    description: "Internal server error",
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/ErrorResponse",
        },
        example: {
          success: false,
          message: "Unexpected server error",
          statusCode: 500,
        },
      },
    },
  },
};
