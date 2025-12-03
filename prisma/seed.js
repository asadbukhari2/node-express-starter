const { PrismaClient } = require("@prisma/client");
const argon2 = require("argon2");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Create permissions
  console.log("Creating permissions...");
  const permissions = await Promise.all([
    // User permissions
    prisma.permission.upsert({
      where: { resource_action: { resource: "user", action: "create" } },
      update: {},
      create: {
        name: "Create User",
        description: "Permission to create new users",
        resource: "user",
        action: "create",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "user", action: "read" } },
      update: {},
      create: {
        name: "Read User",
        description: "Permission to read user data",
        resource: "user",
        action: "read",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "user", action: "update" } },
      update: {},
      create: {
        name: "Update User",
        description: "Permission to update user data",
        resource: "user",
        action: "update",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "user", action: "delete" } },
      update: {},
      create: {
        name: "Delete User",
        description: "Permission to delete users",
        resource: "user",
        action: "delete",
      },
    }),
    // Role permissions
    prisma.permission.upsert({
      where: { resource_action: { resource: "role", action: "create" } },
      update: {},
      create: {
        name: "Create Role",
        description: "Permission to create new roles",
        resource: "role",
        action: "create",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "role", action: "read" } },
      update: {},
      create: {
        name: "Read Role",
        description: "Permission to read role data",
        resource: "role",
        action: "read",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "role", action: "update" } },
      update: {},
      create: {
        name: "Update Role",
        description: "Permission to update role data",
        resource: "role",
        action: "update",
      },
    }),
    prisma.permission.upsert({
      where: { resource_action: { resource: "role", action: "delete" } },
      update: {},
      create: {
        name: "Delete Role",
        description: "Permission to delete roles",
        resource: "role",
        action: "delete",
      },
    }),
  ]);

  console.log(`✅ Created ${permissions.length} permissions`);

  // Create roles
  console.log("Creating roles...");
  const adminRole = await prisma.role.upsert({
    where: { name: "admin" },
    update: {},
    create: {
      name: "admin",
      description: "Administrator with full access",
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: "user" },
    update: {},
    create: {
      name: "user",
      description: "Regular user with limited access",
    },
  });

  console.log("✅ Created roles: admin, user");

  // Assign all permissions to admin role
  console.log("Assigning permissions to admin role...");
  for (const permission of permissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
    });
  }

  console.log("✅ Assigned all permissions to admin role");

  // Assign read permission to user role
  console.log("Assigning permissions to user role...");
  const readUserPermission = permissions.find(
    (p) => p.resource === "user" && p.action === "read"
  );

  if (readUserPermission) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: userRole.id,
          permissionId: readUserPermission.id,
        },
      },
      update: {},
      create: {
        roleId: userRole.id,
        permissionId: readUserPermission.id,
      },
    });
  }

  console.log("✅ Assigned read permission to user role");

  // Create admin user
  console.log("Creating admin user...");
  const hashedPassword = await argon2.hash("Admin123!", {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
    parallelism: 1,
  });

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      username: "admin",
      password: hashedPassword,
      firstName: "Admin",
      lastName: "User",
      isActive: true,
    },
  });

  console.log("✅ Created admin user");

  // Assign admin role to admin user
  console.log("Assigning admin role to admin user...");
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  console.log("✅ Assigned admin role to admin user");

  // Create regular user
  console.log("Creating regular user...");
  const userPassword = await argon2.hash("User123!", {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
    parallelism: 1,
  });

  const regularUser = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      username: "user",
      password: userPassword,
      firstName: "Regular",
      lastName: "User",
      isActive: true,
    },
  });

  console.log("✅ Created regular user");

  // Assign user role to regular user
  console.log("Assigning user role to regular user...");
  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: regularUser.id,
        roleId: userRole.id,
      },
    },
    update: {},
    create: {
      userId: regularUser.id,
      roleId: userRole.id,
    },
  });

  console.log("✅ Assigned user role to regular user");

  console.log("\n🎉 Database seeding completed successfully!");
  console.log("\n📝 Test credentials:");
  console.log("Admin: admin@example.com / Admin123!");
  console.log("User: user@example.com / User123!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
