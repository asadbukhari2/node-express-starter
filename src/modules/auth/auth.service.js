const prisma = require("../../core/database/prisma");
const {
  hashPassword,
  verifyPassword,
  sendEmail,
  generateFourDigitCode,
  generateUniqueUserName,
  OtpExpirAt,
} = require("../../core/utils/password");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../../core/utils/jwt");
const { eventBus, EVENTS } = require("../../core/events/eventBus");
const logger = require("../../core/utils/logger");
/**
 * Auth Service - handles authentication business logic
 */
class AuthService {
  /**
   * Register a new user
   */
  async register(data) {
    const { email, username, password, firstName, lastName } = data;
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

    const hashedPassword = await hashPassword(password);
    const code = generateFourDigitCode().toString();
    const expireAt = OtpExpirAt();
    const uniqueUserName = await generateUniqueUserName(firstName);
    console.log("uniqueUserName ===>>>", uniqueUserName);
    const mailPayload = {
      to: email,
      subject: "Email Verification Code",
      template: `<h1>Welcome to the cherry Gifting App.</h1>
      <h3> Your verification code is  ${code}</h3>`,
    };

    await sendEmail(mailPayload);

    const user = await prisma.user.create({
      data: {
        email,
        username: uniqueUserName,
        password: hashedPassword,
        firstName,
        lastName,
        otpCode: code,
        OtpExpiryTime: expireAt,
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
    });

    logger.info(`User registered: ${user.email}`);

    return user;
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error("Invalid credentials");
    }

    // Check if user is active
    if (!user.isActive) {
      throw new Error("Account is inactive");
    }

    // Verify password
    const isPasswordValid = await verifyPassword(user.password, password);

    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    // Generate tokens
    const payload = {
      id: user.id,
      email: user.email,
      username: user.username,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Calculate expiry date (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // Store refresh token in database
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt,
      },
    });

    // Get user roles
    const roles = user.userRoles.map((ur) => ur.role.name);

    logger.info(`User logged in: ${user.email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
      },
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken) {
    // Verify refresh token
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new Error("Invalid or expired refresh token");
    }

    // Check if refresh token exists in database
    const storedToken = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken) {
      throw new Error("Refresh token not found");
    }

    // Check if token is expired
    if (new Date() > storedToken.expiresAt) {
      await prisma.refreshToken.delete({
        where: { id: storedToken.id },
      });
      throw new Error("Refresh token expired");
    }

    // Check if user is active
    if (!storedToken.user.isActive) {
      throw new Error("Account is inactive");
    }

    // Generate new access token
    const payload = {
      id: storedToken.user.id,
      email: storedToken.user.email,
      username: storedToken.user.username,
    };

    const accessToken = generateAccessToken(payload);

    logger.info(`Access token refreshed for user: ${storedToken.user.email}`);

    return { accessToken };
  }

  /**
   * Logout user
   */
  async logout(refreshToken) {
    // Delete refresh token from database
    const deleted = await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
    if (deleted.count === 0) {
      throw new Error("Refresh token not found");
    }

    logger.info("User logged out");

    return { message: "Logged out successfully" };
  }

  /**Forget Password
   */
  async forgetPassword(email) {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return { message: "User does not exist." };
    }

    return {
      message: "Forget Password successfully",
    };
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Verify current password
    const isPasswordValid = await verifyPassword(
      user.password,
      currentPassword
    );

    if (!isPasswordValid) {
      throw new Error("Current password is incorrect");
    }

    // Hash new password
    const hashedPassword = await hashPassword(newPassword);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Delete all refresh tokens for this user (force re-login)
    await prisma.refreshToken.deleteMany({
      where: { userId },
    });

    logger.info(`Password changed for user: ${user.email}`);

    return { message: "Password changed successfully" };
  }
}

module.exports = new AuthService();
