# API Testing Guide

## Base URL

- **Development**: `http://localhost:3000`
- **API Base**: `http://localhost:3000/api`
- **API Documentation**: `http://localhost:3000/api-docs`

## Test Credentials

### Admin User

- **Email**: `admin@example.com`
- **Password**: `Admin123!`
- **Roles**: `admin` (full access)

### Regular User

- **Email**: `user@example.com`
- **Password**: `User123!`
- **Roles**: `user` (limited access)

---

## Authentication Endpoints

### 1. Register New User

**POST** `/api/auth/register`

**Request Body:**

```json
{
  "email": "newuser@example.com",
  "username": "newuser",
  "password": "Password123!",
  "firstName": "New",
  "lastName": "User"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "newuser@example.com",
      "username": "newuser",
      "firstName": "New",
      "lastName": "User",
      "isActive": true,
      "createdAt": "2025-12-03T18:00:00.000Z"
    }
  }
}
```

---

### 2. Login

**POST** `/api/auth/login`

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@example.com",
      "username": "admin",
      "firstName": "Admin",
      "lastName": "User",
      "roles": ["admin"]
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**💡 Note:** Save the `accessToken` for subsequent requests!

---

### 3. Get Profile (Protected)

**GET** `/api/auth/profile`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@example.com",
      "username": "admin",
      "firstName": "Admin",
      "lastName": "User",
      "roles": ["admin"]
    }
  }
}
```

---

### 4. Refresh Token

**POST** `/api/auth/refresh`

**Request Body:**

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "NEW_ACCESS_TOKEN"
  }
}
```

---

### 5. Change Password (Protected)

**POST** `/api/auth/change-password`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "currentPassword": "Admin123!",
  "newPassword": "NewPassword123!"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### 6. Logout

**POST** `/api/auth/logout`

**Request Body:**

```json
{
  "refreshToken": "YOUR_REFRESH_TOKEN"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## User Management Endpoints (Admin Only)

### 1. Get All Users

**GET** `/api/users?page=1&limit=10&search=john`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Query Parameters:**

- `page` (optional, default: 1)
- `limit` (optional, default: 10)
- `search` (optional)

**Response (200):**

```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid",
        "email": "user@example.com",
        "username": "user",
        "firstName": "Regular",
        "lastName": "User",
        "isActive": true,
        "roles": ["user"],
        "createdAt": "2025-12-03T18:00:00.000Z",
        "updatedAt": "2025-12-03T18:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2,
      "totalPages": 1
    }
  }
}
```

---

### 2. Get User by ID

**GET** `/api/users/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "user",
      "roles": ["user"]
    }
  }
}
```

---

### 3. Create User (Admin Only)

**POST** `/api/users`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "username": "johndoe",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": { ... }
  }
}
```

---

### 4. Update User

**PUT** `/api/users/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "firstName": "Updated",
  "lastName": "Name",
  "isActive": true
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "user": { ... }
  }
}
```

---

### 5. Delete User (Admin Only)

**DELETE** `/api/users/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "message": "User deleted successfully"
}
```

---

### 6. Assign Role to User (Admin Only)

**POST** `/api/users/:id/roles`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "roleId": "ROLE_UUID"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Role assigned successfully",
  "data": {
    "userRole": { ... }
  }
}
```

---

### 7. Revoke Role from User (Admin Only)

**DELETE** `/api/users/:id/roles`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "roleId": "ROLE_UUID"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Role revoked successfully"
}
```

---

## Role Management Endpoints (Admin Only)

### 1. Get All Roles

**GET** `/api/roles`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "roles": [
      {
        "id": "uuid",
        "name": "admin",
        "description": "Administrator with full access",
        "permissions": [...],
        "userCount": 1,
        "createdAt": "2025-12-03T18:00:00.000Z"
      }
    ]
  }
}
```

---

### 2. Get Role by ID

**GET** `/api/roles/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "role": {
      "id": "uuid",
      "name": "admin",
      "description": "Administrator role",
      "permissions": [...],
      "userCount": 1
    }
  }
}
```

---

### 3. Create Role (Admin Only)

**POST** `/api/roles`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "name": "moderator",
  "description": "Moderator role"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Role created successfully",
  "data": {
    "role": { ... }
  }
}
```

---

### 4. Update Role (Admin Only)

**PUT** `/api/roles/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "name": "super-admin",
  "description": "Updated description"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Role updated successfully",
  "data": {
    "role": { ... }
  }
}
```

---

### 5. Delete Role (Admin Only)

**DELETE** `/api/roles/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "message": "Role deleted successfully"
}
```

---

### 6. Assign Permission to Role (Admin Only)

**POST** `/api/roles/:id/permissions`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "permissionId": "PERMISSION_UUID"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Permission assigned successfully",
  "data": {
    "rolePermission": { ... }
  }
}
```

---

### 7. Revoke Permission from Role (Admin Only)

**DELETE** `/api/roles/:id/permissions`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "permissionId": "PERMISSION_UUID"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Permission revoked successfully"
}
```

---

## Permission Management Endpoints (Admin Only)

### 1. Get All Permissions

**GET** `/api/permissions`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "permissions": [
      {
        "id": "uuid",
        "name": "Create User",
        "description": "Permission to create new users",
        "resource": "user",
        "action": "create",
        "roleCount": 1,
        "createdAt": "2025-12-03T18:00:00.000Z"
      }
    ]
  }
}
```

---

### 2. Get Permission by ID

**GET** `/api/permissions/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "permission": {
      "id": "uuid",
      "name": "Create User",
      "resource": "user",
      "action": "create",
      "roles": [...]
    }
  }
}
```

---

### 3. Create Permission (Admin Only)

**POST** `/api/permissions`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "name": "Manage Posts",
  "description": "Permission to manage posts",
  "resource": "post",
  "action": "manage"
}
```

**Response (201):**

```json
{
  "success": true,
  "message": "Permission created successfully",
  "data": {
    "permission": { ... }
  }
}
```

---

### 4. Update Permission (Admin Only)

**PUT** `/api/permissions/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Request Body:**

```json
{
  "name": "Updated Permission Name",
  "description": "Updated description"
}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Permission updated successfully",
  "data": {
    "permission": { ... }
  }
}
```

---

### 5. Delete Permission (Admin Only)

**DELETE** `/api/permissions/:id`

**Headers:**

```
Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Response (200):**

```json
{
  "success": true,
  "message": "Permission deleted successfully"
}
```

---

## Health Check

### Health Status

**GET** `/api/health`

**Response (200):**

```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-12-03T18:00:00.000Z"
}
```

---

## Error Responses

### 400 - Bad Request

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

### 401 - Unauthorized

```json
{
  "success": false,
  "message": "Unauthorized"
}
```

### 403 - Forbidden

```json
{
  "success": false,
  "message": "Forbidden: Insufficient permissions"
}
```

### 404 - Not Found

```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 - Internal Server Error

```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## Testing Workflow

### 1. Login as Admin

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

### 2. Use Access Token

Copy the `accessToken` from the response and use it in subsequent requests:

```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 3. Create a New User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "username": "newuser",
    "password": "Password123!",
    "firstName": "New",
    "lastName": "User"
  }'
```

---

## Rate Limiting

- **Window**: 15 minutes (900,000 ms)
- **Max Requests**: 100 per window
- **Applies to**: All `/api/*` routes

If you exceed the rate limit, you'll receive:

```json
{
  "message": "Too many requests from this IP, please try again later"
}
```

---

## Security Features

1. **JWT Authentication** - Token-based authentication with access & refresh tokens
2. **Password Hashing** - Argon2 algorithm for secure password storage
3. **RBAC** - Role-based access control with permissions
4. **Rate Limiting** - Protection against brute force attacks
5. **CORS** - Configured for allowed origins
6. **Helmet** - Security headers
7. **Input Validation** - Zod schema validation

---

## Event-Driven Architecture

The application emits events for inter-module communication:

- `user.created` - When a new user is created
- `user.updated` - When a user is updated
- `user.deleted` - When a user is deleted
- `role.assigned` - When a role is assigned to a user
- `role.revoked` - When a role is revoked from a user
- `permission.granted` - When a permission is granted to a role
- `permission.revoked` - When a permission is revoked from a role

---

## Technology Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database ORM
- **Argon2** - Password hashing
- **Passport.js** - Authentication (Local + JWT)
- **JWT** - Token-based authentication
- **Zod** - Input validation
- **Winston** - Logging
- **Swagger** - API documentation
- **EventEmitter** - Event-driven architecture

---

## Support

For issues or questions, please refer to:

- **API Docs**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/api/health
