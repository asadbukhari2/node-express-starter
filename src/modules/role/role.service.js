const prisma = require("../../core/database/prisma");
const { eventBus, EVENTS } = require("../../core/events/eventBus");
const logger = require("../../core/utils/logger");

/**
 * Role Service - handles role business logic
 */
class RoleService {
  /**
   * Get all roles
   */
  async getAllRoles() {
    const roles = await prisma.role.findMany({
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: {
            userRoles: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Map roles to include permissions and user count
    return roles.map((role) => ({
      ...role,
      permissions: role.rolePermissions.map((rp) => rp.permission),
      userCount: role._count.userRoles,
      rolePermissions: undefined,
      _count: undefined,
    }));
  }

  /**
   * Get role by ID
   */
  async getRoleById(roleId) {
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
        _count: {
          select: {
            userRoles: true,
          },
        },
      },
    });

    if (!role) {
      throw new Error("Role not found");
    }

    return {
      ...role,
      permissions: role.rolePermissions.map((rp) => rp.permission),
      userCount: role._count.userRoles,
      rolePermissions: undefined,
      _count: undefined,
    };
  }

  /**
   * Create a new role
   */
  async createRole(data) {
    const { name, description } = data;

    // Check if role already exists
    const existingRole = await prisma.role.findUnique({
      where: { name },
    });

    if (existingRole) {
      throw new Error("Role already exists");
    }

    // Create role
    const role = await prisma.role.create({
      data: {
        name,
        description,
      },
    });

    logger.info(`Role created: ${role.name}`);

    return role;
  }

  /**
   * Update role
   */
  async updateRole(roleId, data) {
    // Check if role exists
    const existingRole = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!existingRole) {
      throw new Error("Role not found");
    }

    // Check for unique name constraint
    if (data.name && data.name !== existingRole.name) {
      const conflictingRole = await prisma.role.findUnique({
        where: { name: data.name },
      });

      if (conflictingRole) {
        throw new Error("Role name already exists");
      }
    }

    // Update role
    const updatedRole = await prisma.role.update({
      where: { id: roleId },
      data,
    });

    logger.info(`Role updated: ${updatedRole.name}`);

    return updatedRole;
  }

  /**
   * Delete role
   */
  async deleteRole(roleId) {
    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
      include: {
        _count: {
          select: {
            userRoles: true,
          },
        },
      },
    });

    if (!role) {
      throw new Error("Role not found");
    }

    // Check if role is assigned to any users
    if (role._count.userRoles > 0) {
      throw new Error("Cannot delete role that is assigned to users");
    }

    // Delete role (cascade will handle rolePermissions)
    await prisma.role.delete({
      where: { id: roleId },
    });

    logger.info(`Role deleted: ${role.name}`);

    return { message: "Role deleted successfully" };
  }

  /**
   * Assign permission to role
   */
  async assignPermission(roleId, permissionId) {
    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      throw new Error("Role not found");
    }

    // Check if permission exists
    const permission = await prisma.permission.findUnique({
      where: { id: permissionId },
    });

    if (!permission) {
      throw new Error("Permission not found");
    }

    // Check if role already has the permission
    const existingRolePermission = await prisma.rolePermission.findFirst({
      where: { roleId, permissionId },
    });

    if (existingRolePermission) {
      throw new Error("Role already has this permission");
    }

    // Assign permission
    const rolePermission = await prisma.rolePermission.create({
      data: { roleId, permissionId },
      include: {
        role: true,
        permission: true,
      },
    });

    // Emit permission granted event
    eventBus.publish(EVENTS.PERMISSION_GRANTED, {
      roleId,
      permissionId,
      roleName: role.name,
      permissionName: permission.name,
    });

    logger.info(`Permission ${permission.name} assigned to role ${role.name}`);

    return rolePermission;
  }

  /**
   * Revoke permission from role
   */
  async revokePermission(roleId, permissionId) {
    // Check if role permission exists
    const rolePermission = await prisma.rolePermission.findFirst({
      where: { roleId, permissionId },
      include: { role: true, permission: true },
    });

    if (!rolePermission) {
      throw new Error("Role does not have this permission");
    }

    // Delete role permission
    await prisma.rolePermission.delete({
      where: { id: rolePermission.id },
    });

    // Emit permission revoked event
    eventBus.publish(EVENTS.PERMISSION_REVOKED, {
      roleId,
      permissionId,
      roleName: rolePermission.role.name,
      permissionName: rolePermission.permission.name,
    });

    logger.info(
      `Permission ${rolePermission.permission.name} revoked from role ${rolePermission.role.name}`
    );

    return { message: "Permission revoked successfully" };
  }
}

module.exports = new RoleService();
