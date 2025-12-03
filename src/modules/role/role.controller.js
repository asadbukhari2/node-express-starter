const roleService = require("./role.service");
const logger = require("../../core/utils/logger");

/**
 * Role Controller - handles HTTP requests
 */
class RoleController {
  /**
   * Get all roles
   */
  async getAllRoles(req, res, next) {
    try {
      const roles = await roleService.getAllRoles();

      res.status(200).json({
        success: true,
        data: { roles },
      });
    } catch (error) {
      logger.error("Get all roles error:", error);
      next(error);
    }
  }

  /**
   * Get role by ID
   */
  async getRoleById(req, res, next) {
    try {
      const { id } = req.params;
      const role = await roleService.getRoleById(id);

      res.status(200).json({
        success: true,
        data: { role },
      });
    } catch (error) {
      logger.error("Get role by ID error:", error);

      if (error.message === "Role not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Create new role
   */
  async createRole(req, res, next) {
    try {
      const role = await roleService.createRole(req.body);

      res.status(201).json({
        success: true,
        message: "Role created successfully",
        data: { role },
      });
    } catch (error) {
      logger.error("Create role error:", error);

      if (error.message === "Role already exists") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Update role
   */
  async updateRole(req, res, next) {
    try {
      const { id } = req.params;
      const role = await roleService.updateRole(id, req.body);

      res.status(200).json({
        success: true,
        message: "Role updated successfully",
        data: { role },
      });
    } catch (error) {
      logger.error("Update role error:", error);

      if (error.message === "Role not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "Role name already exists") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Delete role
   */
  async deleteRole(req, res, next) {
    try {
      const { id } = req.params;
      const result = await roleService.deleteRole(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Delete role error:", error);

      if (error.message === "Role not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "Cannot delete role that is assigned to users") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Assign permission to role
   */
  async assignPermission(req, res, next) {
    try {
      const { id } = req.params;
      const { permissionId } = req.body;

      const rolePermission = await roleService.assignPermission(
        id,
        permissionId
      );

      res.status(200).json({
        success: true,
        message: "Permission assigned successfully",
        data: { rolePermission },
      });
    } catch (error) {
      logger.error("Assign permission error:", error);

      if (
        error.message === "Role not found" ||
        error.message === "Permission not found"
      ) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "Role already has this permission") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Revoke permission from role
   */
  async revokePermission(req, res, next) {
    try {
      const { id } = req.params;
      const { permissionId } = req.body;

      const result = await roleService.revokePermission(id, permissionId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Revoke permission error:", error);

      if (error.message === "Role does not have this permission") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }
}

module.exports = new RoleController();
