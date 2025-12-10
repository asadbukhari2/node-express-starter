const authService = require("./auth.service");
const logger = require("../../core/utils/logger");

/**
 * Auth Controller - handles HTTP requests
 */
class AuthController {
  /**
   * Register new user
   */
  async register(req, res, next) {
    try {
      const user = await authService.register(req.body);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: { user },
      });
    } catch (error) {
      logger.error("Register error:", error);
      next(error);
    }
  }

  /**
   * Login user
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: result,
      });
    } catch (error) {
      logger.error("Login error:", error);

      // Return 401 for authentication failures
      if (
        error.message === "Invalid credentials" ||
        error.message === "Account is inactive"
      ) {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshAccessToken(refreshToken);

      res.status(200).json({
        success: true,
        message: "Token refreshed successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Refresh token error:", error);

      // Return 401 for token errors
      if (error.message.includes("token")) {
        return res.status(401).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Logout user
   */
  async logout(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.logout(refreshToken);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Logout error:", error);
      next(error);
    }
  }

  // Forget Password
  async forgetPassword(req, res, next) {
    try {
      const { email } = req.body;
      console.log("Forget Api Started ===>>>");
      const result = await authService.forgetPassword(email);
      console.log("Forget Api Ended Here ===>>>");

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Logout error:", error);
      next(error);
    }
  }

  /**
   * Change password
   */
  async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      const result = await authService.changePassword(
        userId,
        currentPassword,
        newPassword
      );

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Change password error:", error);

      // Return 400 for incorrect current password
      if (error.message === "Current password is incorrect") {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next(error);
    }
  }

  /**
   * Get current user profile
   */
  async getProfile(req, res, next) {
    try {
      const user = req.user;
      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      logger.error("Get profile error:", error);
      next(error);
    }
  }
}

module.exports = new AuthController();
