const permissionService = require("./permission.service");
const logger = require("../../core/utils/logger");

/**
 * Permission Controller - handles HTTP requests
 */
class PermissionController {
  /**
   * Get all permissions
   */
  async getAllPermissions(req, res, next) {
    try {
      const permissions = await permissionService.getAllPermissions();

      res.status(200).json({
        success: true,
        data: { permissions },
      });
    } catch (error) {
      logger.error("Get all permissions error:", error);
      next(error);
    }
  }

  /**
   * Get permission by ID
   */
  async getPermissionById(req, res, next) {
    try {
      const { id } = req.params;
      const permission = await permissionService.getPermissionById(id);

      res.status(200).json({
        success: true,
        data: { permission },
      });
    } catch (error) {
      logger.error("Get permission by ID error:", error);

      if (error.message === "Permission not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Create new permission
   */
  async createPermission(req, res, next) {
    try {
      const permission = await permissionService.createPermission(req.body);

      res.status(201).json({
        success: true,
        message: "Permission created successfully",
        data: { permission },
      });
    } catch (error) {
      logger.error("Create permission error:", error);

      if (
        error.message ===
        "Permission with this resource and action already exists"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Update permission
   */
  async updatePermission(req, res, next) {
    try {
      const { id } = req.params;
      const permission = await permissionService.updatePermission(id, req.body);

      res.status(200).json({
        success: true,
        message: "Permission updated successfully",
        data: { permission },
      });
    } catch (error) {
      logger.error("Update permission error:", error);

      if (error.message === "Permission not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Delete permission
   */
  async deletePermission(req, res, next) {
    try {
      const { id } = req.params;
      const result = await permissionService.deletePermission(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Delete permission error:", error);

      if (error.message === "Permission not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "Cannot delete permission that is assigned to roles"
      ) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Get permissions by resource
   */
  async getPermissionsByResource(req, res, next) {
    try {
      const { resource } = req.params;
      const permissions = await permissionService.getPermissionsByResource(
        resource
      );

      res.status(200).json({
        success: true,
        data: { permissions },
      });
    } catch (error) {
      logger.error("Get permissions by resource error:", error);
      next(error);
    }
  }
}

module.exports = new PermissionController();
