const { z } = require("zod");

/**
 * Create Role DTO
 */
const createRoleSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, "Role name must be at least 2 characters")
      .max(50, "Role name must not exceed 50 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Role name can only contain letters, numbers, hyphens, and underscores"
      ),
    description: z.string().optional(),
  }),
});

/**
 * Update Role DTO
 */
const updateRoleSchema = z.object({
  body: z.object({
    name: z
      .string()
      .min(2, "Role name must be at least 2 characters")
      .max(50, "Role name must not exceed 50 characters")
      .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Role name can only contain letters, numbers, hyphens, and underscores"
      )
      .optional(),
    description: z.string().optional(),
  }),
});

/**
 * Role ID param DTO
 */
const roleIdSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid role ID"),
  }),
});

/**
 * Assign Permission to Role DTO
 */
const assignPermissionSchema = z.object({
  body: z.object({
    permissionId: z.string().uuid("Invalid permission ID"),
  }),
});

module.exports = {
  createRoleSchema,
  updateRoleSchema,
  roleIdSchema,
  assignPermissionSchema,
};
