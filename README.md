# Backend Application Starter

A modular monolith Node.js backend application with Express, Prisma, PostgreSQL, and event-driven architecture. Designed to be easily extractable into microservices.

## Tech Stack

- **Node.js** (JavaScript)
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database ORM
- **Argon2** - Password hashing
- **Passport.js** - Authentication (Local + JWT strategies)
- **JWT** - Token-based authentication
- **Zod** - DTO validation
- **Winston** - Logging
- **EventEmitter** - Event-driven architecture (ready for Kafka migration)
- **Helmet, CORS, Rate-limit** - Security

## Project Structure

```
backend-application-starter/
├── src/
│   ├── core/                    # Shared utilities
│   │   ├── config/
│   │   │   └── env.js
│   │   ├── database/
│   │   │   └── prisma.js
│   │   ├── utils/
│   │   │   ├── jwt.js
│   │   │   ├── password.js
│   │   │   └── logger.js
│   │   └── events/
│   │       └── eventBus.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── rbac.middleware.js
│   │   ├── validation.middleware.js
│   │   └── error.middleware.js
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.service.js
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.dto.js
│   │   │   └── passport.js
│   │   ├── user/
│   │   │   ├── user.controller.js
│   │   │   ├── user.service.js
│   │   │   ├── user.routes.js
│   │   │   └── user.dto.js
│   │   ├── role/
│   │   │   ├── role.controller.js
│   │   │   ├── role.service.js
│   │   │   ├── role.routes.js
│   │   │   └── role.dto.js
│   │   └── permission/
│   │       ├── permission.controller.js
│   │       ├── permission.service.js
│   │       ├── permission.routes.js
│   │       └── permission.dto.js
│   ├── routes/
│   │   └── index.js
│   ├── app.js
│   └── server.js
├── prisma/
│   ├── schema.prisma
│   └── seed.js
├── logs/
├── .env
├── .env.example
├── .gitignore
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration

5. Generate Prisma Client:

   ```bash
   npm run prisma:generate
   ```

6. Run database migrations:

   ```bash
   npm run prisma:migrate
   ```

7. (Optional) Seed the database:
   ```bash
   npm run prisma:seed
   ```

### Running the Application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server will start on port 3000 (by default).

**Important URLs:**

- **API Base**: http://localhost:3000/api
- **API Documentation (Swagger)**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/api/health

### Test Credentials

After running the seed command, you can use these credentials:

- **Admin**: `admin@example.com` / `Admin123!`
- **User**: `user@example.com` / `User123!`

### Docker

Run with Docker Compose:

```bash
docker-compose up -d
```

## API Documentation

### Interactive API Docs (Swagger UI)

Once the server is running, visit **http://localhost:3000/api-docs** to access the interactive Swagger UI documentation where you can:

- Browse all available endpoints
- Test API requests directly from the browser
- See request/response schemas
- Authenticate using JWT tokens

### Testing the API

See the [API_TESTING_GUIDE.md](./API_TESTING_GUIDE.md) for comprehensive testing instructions including:

- Example requests and responses for all endpoints
- Authentication workflow
- CURL commands
- Error handling examples

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/change-password` - Change password (protected)
- `GET /api/auth/profile` - Get user profile (protected)

### Users

- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (protected)
- `POST /api/users` - Create user (Admin only)
- `PUT /api/users/:id` - Update user (protected)
- `DELETE /api/users/:id` - Delete user (Admin only)
- `POST /api/users/:id/roles` - Assign role (Admin only)
- `DELETE /api/users/:id/roles` - Revoke role (Admin only)

### Roles

- `GET /api/roles` - Get all roles (Admin only)
- `POST /api/roles` - Create role (Admin only)
- `GET /api/roles/:id` - Get role by ID (Admin only)
- `PUT /api/roles/:id` - Update role (Admin only)
- `DELETE /api/roles/:id` - Delete role (Admin only)
- `POST /api/roles/:id/permissions` - Assign permission (Admin only)
- `DELETE /api/roles/:id/permissions` - Revoke permission (Admin only)

### Permissions

- `GET /api/permissions` - Get all permissions (Admin only)
- `POST /api/permissions` - Create permission (Admin only)
- `GET /api/permissions/:id` - Get permission by ID (Admin only)
- `PUT /api/permissions/:id` - Update permission (protected)
- `DELETE /api/permissions/:id` - Delete permission (protected)

## Event-Driven Architecture

The application uses Node's EventEmitter for inter-module communication in the monolith. Events are emitted through `src/core/events/eventBus.js`.

### Available Events

- `user.created` - Emitted when a new user is created
- `user.updated` - Emitted when a user is updated
- `user.deleted` - Emitted when a user is deleted
- `role.assigned` - Emitted when a role is assigned to a user

### Migration to Kafka

When migrating to microservices, replace the EventEmitter in `eventBus.js` with Kafka producers/consumers. The module code remains unchanged as they only import from `src/core/events/eventBus.js`.

## Security Features

- Password hashing with Argon2
- JWT token-based authentication
- Refresh token rotation
- Helmet for HTTP headers security
- CORS configuration
- Rate limiting
- Input validation with Zod
- Role-based access control (RBAC)

## Future Microservices Migration

This monolith is designed for easy extraction into microservices:

1. **Isolated Modules**: Each module only imports from `src/core`, no cross-module dependencies
2. **Event-Driven**: Modules communicate via events, easily replaceable with Kafka
3. **Single Database**: Optimized for monolith, can be split per service later
4. **Shared Core**: Core utilities can become npm packages or shared libraries

## License

ISC
