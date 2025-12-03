const prisma = require("../../core/database/prisma");
const logger = require("../../core/utils/logger");

/**
 * Permission Service - handles permission business logic
 */
class PermissionService {
  /**
   * Get all permissions
   */
  async getAllPermissions() {
    const permissions = await prisma.permission.findMany({
      include: {
        _count: {
          select: {
            rolePermissions: true,
          },
        },
      },
      orderBy: [{ resource: "asc" }, { action: "asc" }],
    });

    // Map permissions to include role count
    return permissions.map((permission) => ({
      ...permission,
      roleCount: permission._count.rolePermissions,
      _count: undefined,
    }));
  }

  /**
   * Get permission by ID
   */
  async getPermissionById(permissionId) {
    const permission = await prisma.permission.findUnique({
      where: { id: permissionId },
      include: {
        rolePermissions: {
          include: {
            role: true,
          },
        },
        _count: {
          select: {
            rolePermissions: true,
          },
        },
      },
    });

    if (!permission) {
      throw new Error("Permission not found");
    }

    return {
      ...permission,
      roles: permission.rolePermissions.map((rp) => rp.role),
      roleCount: permission._count.rolePermissions,
      rolePermissions: undefined,
      _count: undefined,
    };
  }

  /**
   * Create a new permission
   */
  async createPermission(data) {
    const { name, description, resource, action } = data;

    // Check if permission already exists with same resource and action
    const existingPermission = await prisma.permission.findUnique({
      where: {
        resource_action: {
          resource,
          action,
        },
      },
    });

    if (existingPermission) {
      throw new Error(
        "Permission with this resource and action already exists"
      );
    }

    // Create permission
    const permission = await prisma.permission.create({
      data: {
        name,
        description,
        resource,
        action,
      },
    });

    logger.info(
      `Permission created: ${permission.name} (${permission.resource}:${permission.action})`
    );

    return permission;
  }

  /**
   * Update permission
   */
  async updatePermission(permissionId, data) {
    // Check if permission exists
    const existingPermission = await prisma.permission.findUnique({
      where: { id: permissionId },
    });

    if (!existingPermission) {
      throw new Error("Permission not found");
    }

    // Note: We don't allow updating resource and action to maintain integrity
    // Only name and description can be updated

    // Update permission
    const updatedPermission = await prisma.permission.update({
      where: { id: permissionId },
      data: {
        name: data.name,
        description: data.description,
      },
    });

    logger.info(`Permission updated: ${updatedPermission.name}`);

    return updatedPermission;
  }

  /**
   * Delete permission
   */
  async deletePermission(permissionId) {
    // Check if permission exists
    const permission = await prisma.permission.findUnique({
      where: { id: permissionId },
      include: {
        _count: {
          select: {
            rolePermissions: true,
          },
        },
      },
    });

    if (!permission) {
      throw new Error("Permission not found");
    }

    // Check if permission is assigned to any roles
    if (permission._count.rolePermissions > 0) {
      throw new Error("Cannot delete permission that is assigned to roles");
    }

    // Delete permission
    await prisma.permission.delete({
      where: { id: permissionId },
    });

    logger.info(`Permission deleted: ${permission.name}`);

    return { message: "Permission deleted successfully" };
  }

  /**
   * Get permissions by resource
   */
  async getPermissionsByResource(resource) {
    const permissions = await prisma.permission.findMany({
      where: { resource },
      orderBy: { action: "asc" },
    });

    return permissions;
  }
}

module.exports = new PermissionService();
