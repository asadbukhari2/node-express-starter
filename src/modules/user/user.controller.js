const userService = require("./user.service");
const logger = require("../../core/utils/logger");

/**
 * User Controller - handles HTTP requests
 */
class UserController {
  /**
   * Get all users
   */
  async getAllUsers(req, res, next) {
    try {
      const { page, limit, search } = req.query;
      const result = await userService.getAllUsers(page, limit, search);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      logger.error("Get all users error:", error);
      next(error);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      logger.error("Get user by ID error:", error);

      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Create new user
   */
  async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);

      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: { user },
      });
    } catch (error) {
      logger.error("Create user error:", error);

      if (
        error.message === "Email already registered" ||
        error.message === "Username already taken"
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
   * Update user
   */
  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.updateUser(id, req.body);

      res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: { user },
      });
    } catch (error) {
      logger.error("Update user error:", error);

      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (
        error.message === "Email already in use" ||
        error.message === "Username already taken"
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
   * Delete user
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const result = await userService.deleteUser(id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Delete user error:", error);

      if (error.message === "User not found") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Assign role to user
   */
  async assignRole(req, res, next) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      const userRole = await userService.assignRole(id, roleId);

      res.status(200).json({
        success: true,
        message: "Role assigned successfully",
        data: { userRole },
      });
    } catch (error) {
      logger.error("Assign role error:", error);

      if (
        error.message === "User not found" ||
        error.message === "Role not found"
      ) {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      if (error.message === "User already has this role") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Revoke role from user
   */
  async revokeRole(req, res, next) {
    try {
      const { id } = req.params;
      const { roleId } = req.body;

      const result = await userService.revokeRole(id, roleId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Revoke role error:", error);

      if (error.message === "User does not have this role") {
        return res.status(404).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }
}

module.exports = new UserController();
