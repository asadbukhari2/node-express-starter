const { z } = require("zod");

/**
 * Create User DTO
 */
const createUserSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must not exceed 30 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores"
      ),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
  }),
});

/**
 * Update User DTO
 */
const updateUserSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address").optional(),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must not exceed 30 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores"
      )
      .optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

/**
 * User ID param DTO
 */
const userIdSchema = z.object({
  params: z.object({
    id: z.string().uuid("Invalid user ID"),
  }),
});

/**
 * Query pagination DTO
 */
const paginationSchema = z.object({
  query: z.object({
    page: z.string().regex(/^\d+$/).transform(Number).optional().default("1"),
    limit: z.string().regex(/^\d+$/).transform(Number).optional().default("10"),
    search: z.string().optional(),
  }),
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  paginationSchema,
};
