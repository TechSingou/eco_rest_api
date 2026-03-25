module.exports = {
  /**
   * ====================================
   * GET /categories/tree
   * ====================================
   */
  "/categories": {
    get: {
      tags: ["Categories"],
      summary: "Get all category tree",
      description: "Retrieve all categories structured as a tree",
      security: {
        bearerAuth: [],
      },
      responses: {
        200: {
          description: "Categories retrieved successfully",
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
                      $ref: "#/components/schemas/Category",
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
      tags: ["Categories"],
      summary: "New category",
      description: "Create a brand new category",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/Category",
            },
          },
        },
      },
      responses: {
        200: {
          description: "Category created successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: { type: "string" },
                  data: {
                    $ref: "#/components/schemas/Category",
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  /**
   * ====================================
   * GET /categories/{categoryId}
   * ====================================
   */
  "/categories/{categoryId}": {
    get: {
      tags: ["Categories"],
      summary: "Get category by Id",
      description: "Retrieve a category given the category Id ",
      parameters: [{ $ref: "#/components/parameters/CategoryIdParam" }],
      responses: {
        200: {
          description: "Category retrieved successfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: "string",
                  data: {
                    $ref: "#/components/schemas/Category",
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
     * PUT /categories/{categoryId}
     * ====================================
     */
    patch: {
      tags: ["Categories"],
      summary: "Update category",
      description: "Update part or all atributes of category",
      parameters: [
        {
          $ref: "#/components/parameters/CategoryIdParam",
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                category: {
                  $ref: "#/components/schemas/Category",
                },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "Category updated sucessfully",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: "string",
                  data: {
                    $ref: "#/components/schemas/Category",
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
     * DELETE /categories/{categoryId}
     * ====================================
     */
    delete: {
      tags: ["Categories"],
      summary: "Delete a category",
      description: "Soft delete a given category by Id",
      parameters: [
        {
          $ref: "#/components/parameters/CategoryIdParam",
        },
      ],
      responses: {
        204: {
          description: "Category deleted successfully",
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
  /**
   * ==========================================
   * GET /categories/{categoryId}/subcategories
   * ==========================================
   */
  "/categories/{categoryId}/subcategories": {
    get: {
      tags: ["Categories"],
      summary: "Get all subcategories",
      description: "Retrieve all the subcategories of a given category id",
      parameters: [
        {
          $ref: "#/components/parameters/ParentCategoryQuery",
        },
      ],
      responses: {
        200: {
          description: "Subcategories fetched successfully",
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
                      $ref: "#/components/schemas/Category",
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
  },
  /**
   * ==========================================
   * GET /categories/{categoryId}/products
   * ==========================================
   */
  "/categories/{categoryId}/products": {
    get: {
      tags: ["Categories"],
      summary: "Get all products of a category",
      description: "Retrieve all the products of a given category",
      parameters: [
        {
          $ref: "#/components/parameters/CategoryIdParam",
        },
      ],
      responses: {
        200: {
          description: "Products retrieved successfully.",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  statusCode: { type: "integer", example: 200 },
                  success: { type: "boolean", example: true },
                  message: { type: "string" },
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
  },
};
