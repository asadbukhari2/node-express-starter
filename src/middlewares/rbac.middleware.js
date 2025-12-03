const prisma = require("../core/database/prisma");
const logger = require("../core/utils/logger");

/**
 * Check if user has a specific role
 * @param {String|Array} roles - Required role(s)
 */
const hasRole = (roles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const requiredRoles = Array.isArray(roles) ? roles : [roles];

      // Get user roles from database
      const userRoles = await prisma.userRole.findMany({
        where: { userId: req.user.id },
        include: { role: true },
      });

      const userRoleNames = userRoles.map((ur) => ur.role.name);

      // Check if user has any of the required roles
      const hasRequiredRole = requiredRoles.some((role) =>
        userRoleNames.includes(role)
      );

      if (!hasRequiredRole) {
        logger.warn(
          `Access denied for user ${
            req.user.id
          }. Required roles: ${requiredRoles.join(", ")}`
        );
        return res.status(403).json({
          success: false,
          message: "Forbidden: Insufficient permissions",
        });
      }

      // Attach roles to request for further use
      req.userRoles = userRoleNames;
      next();
    } catch (error) {
      logger.error("RBAC error:", error);
      return res.status(500).json({
        success: false,
        message: "Authorization error",
      });
    }
  };
};

/**
 * Check if user has a specific permission
 * @param {String} resource - Resource name
 * @param {String} action - Action name (create, read, update, delete)
 */
const hasPermission = (resource, action) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      // Get user roles
      const userRoles = await prisma.userRole.findMany({
        where: { userId: req.user.id },
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true,
                },
              },
            },
          },
        },
      });

      // Extract all permissions
      const permissions = userRoles.flatMap((ur) =>
        ur.role.rolePermissions.map((rp) => rp.permission)
      );

      // Check if user has the required permission
      const hasRequiredPermission = permissions.some(
        (permission) =>
          permission.resource === resource && permission.action === action
      );

      if (!hasRequiredPermission) {
        logger.warn(
          `Access denied for user ${req.user.id}. Required permission: ${resource}:${action}`
        );
        return res.status(403).json({
          success: false,
          message: "Forbidden: Insufficient permissions",
        });
      }

      next();
    } catch (error) {
      logger.error("Permission check error:", error);
      return res.status(500).json({
        success: false,
        message: "Authorization error",
      });
    }
  };
};

/**
 * Check if user is accessing their own resource
 * @param {String} paramName - Parameter name in req.params (default: 'id')
 */
const isOwner = (paramName = "id") => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const resourceUserId = req.params[paramName];

    if (req.user.id !== resourceUserId) {
      logger.warn(
        `User ${req.user.id} attempted to access resource owned by ${resourceUserId}`
      );
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only access your own resources",
      });
    }

    next();
  };
};

/**
 * Check if user is owner OR has a specific role
 */
const isOwnerOrHasRole = (paramName = "id", roles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const resourceUserId = req.params[paramName];

    // Check if owner
    if (req.user.id === resourceUserId) {
      return next();
    }

    // Check if has required role
    const requiredRoles = Array.isArray(roles) ? roles : [roles];
    const userRoles = await prisma.userRole.findMany({
      where: { userId: req.user.id },
      include: { role: true },
    });

    const userRoleNames = userRoles.map((ur) => ur.role.name);
    const hasRequiredRole = requiredRoles.some((role) =>
      userRoleNames.includes(role)
    );

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Insufficient permissions",
      });
    }

    next();
  };
};

module.exports = {
  hasRole,
  hasPermission,
  isOwner,
  isOwnerOrHasRole,
};
