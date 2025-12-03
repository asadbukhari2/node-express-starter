const express = require("express");
const permissionController = require("./permission.controller");
const { validate } = require("../../middlewares/validation.middleware");
const { authenticate } = require("../../middlewares/auth.middleware");
const { hasRole } = require("../../middlewares/rbac.middleware");
const {
  createPermissionSchema,
  updatePermissionSchema,
  permissionIdSchema,
} = require("./permission.dto");

const router = express.Router();

/**
 * @route   GET /api/permissions
 * @desc    Get all permissions
 * @access  Private (Admin only)
 */
router.get(
  "/",
  authenticate,
  hasRole(["admin"]),
  permissionController.getAllPermissions.bind(permissionController)
);

/**
 * @route   GET /api/permissions/:id
 * @desc    Get permission by ID
 * @access  Private (Admin only)
 */
router.get(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate(permissionIdSchema),
  permissionController.getPermissionById.bind(permissionController)
);

/**
 * @route   POST /api/permissions
 * @desc    Create new permission
 * @access  Private (Admin only)
 */
router.post(
  "/",
  authenticate,
  hasRole(["admin"]),
  validate(createPermissionSchema),
  permissionController.createPermission.bind(permissionController)
);

/**
 * @route   PUT /api/permissions/:id
 * @desc    Update permission
 * @access  Private (Admin only)
 */
router.put(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate({ ...permissionIdSchema, ...updatePermissionSchema }),
  permissionController.updatePermission.bind(permissionController)
);

/**
 * @route   DELETE /api/permissions/:id
 * @desc    Delete permission
 * @access  Private (Admin only)
 */
router.delete(
  "/:id",
  authenticate,
  hasRole(["admin"]),
  validate(permissionIdSchema),
  permissionController.deletePermission.bind(permissionController)
);

/**
 * @route   GET /api/permissions/resource/:resource
 * @desc    Get permissions by resource
 * @access  Private (Admin only)
 */
router.get(
  "/resource/:resource",
  authenticate,
  hasRole(["admin"]),
  permissionController.getPermissionsByResource.bind(permissionController)
);

module.exports = router;
