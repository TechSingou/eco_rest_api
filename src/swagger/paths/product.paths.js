const { tags } = require("..");

module.exports = {
  /**
   * ======================
   * GET /products
   * ======================
   */
  "/products": {
    get: {
      tags: ["Products"],
      summary: "Get all products",
      description: "Retrieve all the products",
      responses: {
        200: {
          description: "All products retrieved successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: { type: "string" },
                  data: {
                    type: "array",
                    items: {
                      $ref: "#/components/schemas/Product",
                    },
                  },
                },
              },
            },
          },
        },
        500: {
          $ref: "#/components/responses/InternalServerError",
        },
      },
    },
    post: {
      tags: ["Products"],
      summary: "Create new product",
      description: "Create a brand new product",
      resquestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {},
            },
          },
        },
      },
      responses: {
        201: {},
      },
    },
  },
  /**
   * ======================
   * GET /products
   * ======================
   */
  "/products/{productId}": {
    get: {
      tags: ["Products"],
      summary: "Get product by Id",
      description: "Retrive a product by the given Id",
      parameters: [{ $ref: "#/components/parameters/ProductIdParam" }],
      responses: {
        200: {
          description: "Product retrived successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: "string",
                  data: {
                    $ref: "#/components/schemas/Product",
                  },
                },
              },
            },
          },
        },
        404: {
          $ref: "#/components/responses/NotFound",
        },
        500: {
          $ref: "#/components/responses/InternalServerError",
        },
      },
    },
    /**
     * ====================================
     * PUT /products/{productId}
     * ====================================
     */
    patch: {
      tags: ["Products"],
      summary: "Update product",
      description: "Update part or all atributes of a product",
      parameters: [{ $ref: "#/components/parameters/ProductIdParam" }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                product: {
                  $ref: "#/components/schemas/Product",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Product updated successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: "string",
                  data: {
                    $ref: "#/components/schemas/Product",
                  },
                },
              },
            },
          },
        },
        400: {
          $ref: "#/components/responses/BadRequest",
        },
        404: {
          $ref: "#/components/responses/NotFound",
        },
        500: {
          $ref: "#/components/responses/InternalServerError",
        },
      },
    },
    /**
     * ====================================
     * DELETE /products/{productId}
     * ====================================
     */
    delete: {
      tags: ["Products"],
      summary: "Delete product",
      description: "Soft delete a given product by Id",
      parameters: [{ $ref: "#/components/parameters/ProductIdParam" }],
      responses: {
        204: {
          description: "Product deleted successfully",
        },
        404: {
          $ref: "#/components/responses/NotFound",
        },
        500: {
          $ref: "#/components/responses/InternalServerError",
        },
      },
    },
  },
};
