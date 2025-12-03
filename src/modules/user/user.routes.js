const express = require("express");
const userController = require("./user.controller");
const { validate } = require("../../middlewares/validation.middleware");
const { authenticate } = require("../../middlewares/auth.middleware");
const { hasRole } = require("../../middlewares/rbac.middleware");
const {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  paginationSchema,
} = require("./user.dto");

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users with pagination
 * @access  Private (Admin only)
 */
router.get(
  "/",
  authenticate,
  hasRole(["admin"]),
  validate(paginationSchema),
  userController.getAllUsers.bind(userController)
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get(
  "/:id",
  authenticate,
  validate(userIdSchema),
  userController.getUserById.bind(userController)
);

/**
 * @route   POST /api/users
 * @desc    Create new user
 * @access  Private (Admin only)
 */
router.post(
  "/",
  authenticate,
  hasRole(["admin"]),
  validate(createUserSchema),
  userController.createUser.bind(userController)
);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private
 */
router.put(
  "/:id",
  authenticate,
  validate({ ...userIdSchema, ...updateUserSchema }),
  userController.updateUser.bind(userController)
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate(userIdSchema),
  userController.deleteUser.bind(userController)
);

/**
 * @route   POST /api/users/:id/roles
 * @desc    Assign role to user
 * @access  Private (Admin only)
 */
router.post(
  "/:id/roles",
  authenticate,
  hasRole(["admin"]),
  validate(userIdSchema),
  userController.assignRole.bind(userController)
);

/**
 * @route   DELETE /api/users/:id/roles
 * @desc    Revoke role from user
 * @access  Private (Admin only)
 */
router.delete(
  "/:id/roles",
  authenticate,
  hasRole(["admin"]),
  validate(userIdSchema),
  userController.revokeRole.bind(userController)
);

module.exports = router;
