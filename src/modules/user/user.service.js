const prisma = require("../../core/database/prisma");
const { hashPassword } = require("../../core/utils/password");
const { eventBus, EVENTS } = require("../../core/events/eventBus");
const logger = require("../../core/utils/logger");

/**
 * User Service - handles user business logic
 */
class UserService {
  /**
   * Get all users with pagination
   */
  async getAllUsers(page = 1, limit = 10, search = "") {
    const skip = (page - 1) * limit;

    const whereClause = search
      ? {
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          userRoles: {
            include: {
              role: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    // Map users to include roles
    const usersWithRoles = users.map((user) => ({
      ...user,
      roles: user.userRoles.map((ur) => ur.role.name),
      userRoles: undefined, // Remove userRoles from response
    }));

    return {
      users: usersWithRoles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Include roles in response
    return {
      ...user,
      roles: user.userRoles.map((ur) => ur.role.name),
      userRoles: undefined,
    };
  }

  /**
   * Create a new user
   */
  async createUser(data) {
    const { email, username, password, firstName, lastName } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new Error("Email already registered");
      }
      if (existingUser.username === username) {
        throw new Error("Username already taken");
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        firstName,
        lastName,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Emit user created event
    eventBus.publish(EVENTS.USER_CREATED, {
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    logger.info(`User created: ${user.email}`);

    return user;
  }

  /**
   * Update user
   */
  async updateUser(userId, data) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      throw new Error("User not found");
    }

    // Check for unique constraints
    if (data.email || data.username) {
      const conflictingUser = await prisma.user.findFirst({
        where: {
          AND: [
            { id: { not: userId } },
            {
              OR: [
                data.email ? { email: data.email } : {},
                data.username ? { username: data.username } : {},
              ].filter((clause) => Object.keys(clause).length > 0),
            },
          ],
        },
      });

      if (conflictingUser) {
        if (conflictingUser.email === data.email) {
          throw new Error("Email already in use");
        }
        if (conflictingUser.username === data.username) {
          throw new Error("Username already taken");
        }
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        isActive: true,
        updatedAt: true,
      },
    });

    // Emit user updated event
    eventBus.publish(EVENTS.USER_UPDATED, {
      userId: updatedUser.id,
      changes: data,
    });

    logger.info(`User updated: ${updatedUser.email}`);

    return updatedUser;
  }

  /**
   * Delete user
   */
  async deleteUser(userId) {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Delete user (cascade will handle related records)
    await prisma.user.delete({
      where: { id: userId },
    });

    // Emit user deleted event
    eventBus.publish(EVENTS.USER_DELETED, {
      userId,
      email: user.email,
    });

    logger.info(`User deleted: ${user.email}`);

    return { message: "User deleted successfully" };
  }

  /**
   * Assign role to user
   */
  async assignRole(userId, roleId) {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Check if role exists
    const role = await prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      throw new Error("Role not found");
    }

    // Check if user already has the role
    const existingUserRole = await prisma.userRole.findFirst({
      where: { userId, roleId },
    });

    if (existingUserRole) {
      throw new Error("User already has this role");
    }

    // Assign role
    const userRole = await prisma.userRole.create({
      data: { userId, roleId },
      include: {
        role: true,
        user: {
          select: {
            id: true,
            email: true,
            username: true,
          },
        },
      },
    });

    // Emit role assigned event
    eventBus.publish(EVENTS.ROLE_ASSIGNED, {
      userId,
      roleId,
      roleName: role.name,
    });

    logger.info(`Role ${role.name} assigned to user ${user.email}`);

    return userRole;
  }

  /**
   * Revoke role from user
   */
  async revokeRole(userId, roleId) {
    // Check if user role exists
    const userRole = await prisma.userRole.findFirst({
      where: { userId, roleId },
      include: { role: true, user: true },
    });

    if (!userRole) {
      throw new Error("User does not have this role");
    }

    // Delete user role
    await prisma.userRole.delete({
      where: { id: userRole.id },
    });

    // Emit role revoked event
    eventBus.publish(EVENTS.ROLE_REVOKED, {
      userId,
      roleId,
      roleName: userRole.role.name,
    });

    logger.info(
      `Role ${userRole.role.name} revoked from user ${userRole.user.email}`
    );

    return { message: "Role revoked successfully" };
  }
}

module.exports = new UserService();
