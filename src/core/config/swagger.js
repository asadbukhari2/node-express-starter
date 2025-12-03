const swaggerJsdoc = require("swagger-jsdoc");
const config = require("./env");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Backend Application Starter API",
      version: "1.0.0",
      description:
        "A modular monolith Node.js backend with Express, Prisma, and event-driven architecture. Built with JWT authentication, RBAC, and ready for microservices migration.",
      contact: {
        name: "API Support",
        email: "support@example.com",
      },
      license: {
        name: "ISC",
        url: "https://opensource.org/licenses/ISC",
      },
    },
    servers: [
      {
        url: `http://localhost:${config.port}`,
        description: "Development server",
      },
      {
        url: "https://api.example.com",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token in the format: Bearer <token>",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Error message",
            },
            statusCode: {
              type: "integer",
              example: 400,
            },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Validation failed",
            },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: {
                    type: "string",
                    example: "email",
                  },
                  message: {
                    type: "string",
                    example: "Invalid email address",
                  },
                },
              },
            },
          },
        },
        User: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              example: "123e4567-e89b-12d3-a456-426614174000",
            },
            email: {
              type: "string",
              format: "email",
              example: "user@example.com",
            },
            username: {
              type: "string",
              example: "johndoe",
            },
            firstName: {
              type: "string",
              example: "John",
            },
            lastName: {
              type: "string",
              example: "Doe",
            },
            isActive: {
              type: "boolean",
              example: true,
            },
            roles: {
              type: "array",
              items: {
                type: "string",
              },
              example: ["user"],
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Role: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            name: {
              type: "string",
              example: "admin",
            },
            description: {
              type: "string",
              example: "Administrator role",
            },
            permissions: {
              type: "array",
              items: {
                $ref: "#/components/schemas/Permission",
              },
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Permission: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            name: {
              type: "string",
              example: "Create User",
            },
            description: {
              type: "string",
              example: "Permission to create new users",
            },
            resource: {
              type: "string",
              example: "user",
            },
            action: {
              type: "string",
              example: "create",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
      },
    },
    tags: [
      {
        name: "Authentication",
        description:
          "Authentication endpoints for user registration, login, and token management",
      },
      {
        name: "Users",
        description: "User management endpoints",
      },
      {
        name: "Roles",
        description: "Role management endpoints",
      },
      {
        name: "Permissions",
        description: "Permission management endpoints",
      },
      {
        name: "Health",
        description: "Health check and status endpoints",
      },
    ],
  },
  apis: ["./src/modules/**/*.routes.js", "./src/routes/index.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
