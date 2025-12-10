const passport = require("passport");
const { Strategy: LocalStrategy } = require("passport-local");
const { Strategy: JwtStrategy, ExtractJwt } = require("passport-jwt");
const prisma = require("../../core/database/prisma");
const { verifyPassword } = require("../../core/utils/password");
const config = require("../../core/config/env");
const logger = require("../../core/utils/logger");

/**
 * Local Strategy - for username/password authentication
 */
passport.use(
  new LocalStrategy(
    {
      usernameField: "email",
      passwordField: "password",
    },
    async (email, password, done) => {
      try {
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
          return done(null, false, { message: "Invalid credentials" });
        }

        // Check if user is active
        if (!user.isActive) {
          return done(null, false, { message: "Account is inactive" });
        }

        // Verify password
        const isPasswordValid = await verifyPassword(user.password, password);

        if (!isPasswordValid) {
          return done(null, false, { message: "Invalid credentials" });
        }

        // Get user roles
        const roles = user.userRoles.map((ur) => ur.role.name);

        // Return user without password
        const userWithoutPassword = {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          roles,
        };

        return done(null, userWithoutPassword);
      } catch (error) {
        logger.error("Local strategy error:", error);
        return done(error);
      }
    }
  )
);

/**
 * JWT Strategy - for token-based authentication
 */
passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.jwt.secret,
    },
    async (payload, done) => {
      try {
        // Find user by ID from token payload
        const user = await prisma.user.findUnique({
          where: { id: payload.id },
          // include: {
          //   userRoles: {
          //     include: {
          //       role: true,
          //     },
          //   },
          // },
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true,
            isActive: true,
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        });

        if (!user) {
          return done(null, false, { message: "User not found" });
        }

        // Check if user is active
        if (!user.isActive) {
          return done(null, false, { message: "Account is inactive" });
        }

        // Get user roles
        const roles = user.userRoles.map((ur) => ur.role.name);

        // Attach roles to user object
        const userWithRoles = {
          ...user,
          roles,
        };

        return done(null, userWithRoles);
      } catch (error) {
        logger.error("JWT strategy error:", error);
        return done(error);
      }
    }
  )
);

module.exports = passport;
