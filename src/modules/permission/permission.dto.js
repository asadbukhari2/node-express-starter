const { z } = require("zod");

/**
 * Create Permission DTO
 */
const createPermissionSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, "Permission name must be at least 2 characters")
      .max(100, "Permission name must not exceed 100 characters"),
    description: z.string().optional(),
    resource: z
      .string()
      .min(2, "Resource name must be at least 2 characters")
      .max(50, "Resource name must not exceed 50 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Resource can only contain letters, numbers, hyphens, and underscores"
      ),
    action: z
      .string()
      .min(2, "Action must be at least 2 characters")
      .max(20, "Action must not exceed 20 characters")
      .regex(/^[a-zA-Z]+$/, "Action can only contain letters"),
  }),
});

/**
 * Update Permission DTO
 */
const updatePermissionSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, "Permission name must be at least 2 characters")
      .max(100, "Permission name must not exceed 100 characters")
      .optional(),
    description: z.string().optional(),
  }),
});

/**
 * Permission ID param DTO
 */
const permissionIdSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid permission ID"),
  }),
});

module.exports = {
  createPermissionSchema,
  updatePermissionSchema,
  permissionIdSchema,
};
