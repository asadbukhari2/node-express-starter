const express = require("express");
const roleController = require("./role.controller");
const { validate } = require("../../middlewares/validation.middleware");
const { authenticate } = require("../../middlewares/auth.middleware");
const { hasRole } = require("../../middlewares/rbac.middleware");
const {
  createRoleSchema,
  updateRoleSchema,
  roleIdSchema,
  assignPermissionSchema,
} = require("./role.dto");

const router = express.Router();

/**
 * @route   GET /api/roles
 * @desc    Get all roles
 * @access  Private (Admin only)
 */
router.get(
  "/",
  authenticate,
  hasRole(["admin"]),
  roleController.getAllRoles.bind(roleController)
);

/**
 * @route   GET /api/roles/:id
 * @desc    Get role by ID
 * @access  Private (Admin only)
 */
router.get(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate(roleIdSchema),
  roleController.getRoleById.bind(roleController)
);

/**
 * @route   POST /api/roles
 * @desc    Create new role
 * @access  Private (Admin only)
 */
router.post(
  "/",
  authenticate,
  hasRole(["admin"]),
  validate(createRoleSchema),
  roleController.createRole.bind(roleController)
);

/**
 * @route   PUT /api/roles/:id
 * @desc    Update role
 * @access  Private (Admin only)
 */
router.put(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate({ ...roleIdSchema, ...updateRoleSchema }),
  roleController.updateRole.bind(roleController)
);

/**
 * @route   DELETE /api/roles/:id
 * @desc    Delete role
 * @access  Private (Admin only)
 */
router.delete(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate(roleIdSchema),
  roleController.deleteRole.bind(roleController)
);

/**
 * @route   POST /api/roles/:id/permissions
 * @desc    Assign permission to role
 * @access  Private (Admin only)
 */
router.post(
  "/:id/permissions",
  authenticate,
  hasRole(["admin"]),
  validate({ ...roleIdSchema, ...assignPermissionSchema }),
  roleController.assignPermission.bind(roleController)
);

/**
 * @route   DELETE /api/roles/:id/permissions
 * @desc    Revoke permission from role
 * @access  Private (Admin only)
 */
router.delete(
  "/:id/permissions",
  authenticate,
  hasRole(["admin"]),
  validate({ ...roleIdSchema, ...assignPermissionSchema }),
  roleController.revokePermission.bind(roleController)
);

module.exports = router;
