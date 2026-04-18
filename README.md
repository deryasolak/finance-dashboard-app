# Personal Finance Tracking API

A production-ready Node.js Express backend for personal finance tracking with JWT authentication, PostgreSQL, and clean architecture.

## 📋 Features

- ✅ JWT-based authentication with secure password hashing
- ✅ PostgreSQL database with Prisma ORM
- ✅ Clean architecture (Controllers → Services → Repositories)
- ✅ Input validation and error handling
- ✅ RESTful API endpoints
- ✅ Type-safe TypeScript implementation
- ✅ Environment configuration management
- ✅ Comprehensive error handling
- ✅ CORS enabled
- ✅ Request logging with Morgan

## 📁 Folder Structure

```
finance-api/
├── src/
│   ├── config/                 # Configuration files
│   │   └── index.ts           # Environment variables and config
│   ├── controllers/            # HTTP request handlers
│   │   └── index.ts           # Auth, Category, Transaction controllers
│   ├── services/               # Business logic layer
│   │   └── index.ts           # Auth, Category, Transaction services
│   ├── repositories/           # Database access layer
│   │   └── index.ts           # User, Category, Transaction repositories
│   ├── middleware/             # Express middleware
│   │   ├── auth.ts            # JWT authentication middleware
│   │   ├── validation.ts      # Input validation middleware
│   │   └── errorHandler.ts    # Global error handler
│   ├── routes/                 # API route handlers
│   │   ├── auth.ts            # Authentication routes
│   │   ├── categories.ts      # Category management routes
│   │   └── transactions.ts    # Transaction management routes
│   ├── validators/             # Input validation rules
│   │   └── index.ts           # Validators for all endpoints
│   ├── utils/                  # Utility functions
│   │   ├── jwt.ts             # JWT operations
│   │   ├── password.ts        # Password hashing and verification
│   │   ├── errors.ts          # Custom error classes
│   │   └── response.ts        # API response formatting
│   ├── app.ts                 # Express app configuration
│   └── index.ts               # Server entry point
├── prisma/
│   ├── schema.prisma          # Database schema definition
│   └── seed.ts                # Database seeding script
├── dist/                       # Compiled JavaScript (after build)
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
├── .env.example               # Environment variables template
├── .eslintrc.json             # ESLint configuration
├── .prettierrc                 # Prettier configuration
└── README.md                  # This file
```

## 🏗️ Architecture

### Clean Architecture Layers

1. **Controllers** (`src/controllers/`)
   - Handle HTTP requests/responses
   - Delegate business logic to services
   - Format responses

2. **Services** (`src/services/`)
   - Implement business logic
   - Orchestrate repositories
   - Perform validation
   - Handle application errors

3. **Repositories** (`src/repositories/`)
   - Abstract database operations
   - Prisma client interactions
   - Data persistence logic

4. **Middleware** (`src/middleware/`)
   - Request authentication
   - Input validation
   - Error handling
   - Request logging

### Database Models

```typescript
User
├── id (UUID)
├── email (unique)
├── name
├── password (hashed)
├── createdAt
└── updatedAt

Category
├── id (UUID)
├── name
├── type (INCOME | EXPENSE)
├── color
├── userId (FK)
├── createdAt
└── updatedAt

Transaction
├── id (UUID)
├── amount
├── description
├── type (INCOME | EXPENSE)
├── date
├── userId (FK)
├── categoryId (FK)
├── createdAt
└── updatedAt
```

## 🚀 Getting Started

### Prerequisites

- Node.js ≥ 18
- PostgreSQL ≥ 12
- npm or yarn

### Installation

1. **Clone and setup**
```bash
cd finance-api
npm install
```

2. **Environment configuration**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/finance_db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3000
NODE_ENV="development"
```

3. **Database setup**
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database (optional)
npm run prisma:seed
```

4. **Start development server**
```bash
npm run dev
```

Server runs at: http://localhost:3000

## 📚 API Documentation

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Categories

#### Get All Categories
```http
GET /api/categories
Authorization: Bearer <token>
```

#### Create Category
```http
POST /api/categories
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Groceries",
  "type": "EXPENSE",
  "color": "#FF5733"
}
```

#### Update Category
```http
PUT /api/categories/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "color": "#3374FF"
}
```

#### Delete Category
```http
DELETE /api/categories/:id
Authorization: Bearer <token>
```

### Transactions

#### Get Transactions
```http
GET /api/transactions?startDate=2024-01-01&endDate=2024-12-31&type=EXPENSE&limit=50
Authorization: Bearer <token>
```

#### Create Transaction
```http
POST /api/transactions
Authorization: Bearer <token>
Content-Type: application/json

{
  "categoryId": "uuid",
  "amount": 50.00,
  "type": "EXPENSE",
  "description": "Grocery shopping",
  "date": "2024-04-15"
}
```

#### Get Transaction
```http
GET /api/transactions/:id
Authorization: Bearer <token>
```

#### Update Transaction
```http
PUT /api/transactions/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 75.00,
  "description": "Updated description"
}
```

#### Delete Transaction
```http
DELETE /api/transactions/:id
Authorization: Bearer <token>
```

#### Get Statistics
```http
GET /api/transactions/stats?startDate=2024-01-01&type=EXPENSE
Authorization: Bearer <token>
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test:coverage
```

## 📝 Scripts

```bash
npm run dev              # Start development server (with reload)
npm run build            # Build TypeScript
npm start                # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:seed      # Seed database with sample data
npm run lint             # Check code style
npm run lint:fix         # Fix code style issues
npm run format           # Format code with Prettier
```

## 🔐 Security Features

- **Password Hashing**: bcryptjs with 10 salt rounds
- **JWT Authentication**: Secure token-based auth
- **Input Validation**: Express-validator
- **CORS Protection**: Enabled and configurable
- **Error Handling**: No sensitive info in errors
- **SQL Injection Protection**: Prisma parameterized queries
- **Environment Secrets**: Secure configuration management

## 🚨 Error Handling

The API includes comprehensive error handling:

```typescript
ValidationError (400)       // Invalid input
AuthenticationError (401)   // Missing/invalid token
AuthorizationError (403)    // Access denied
NotFoundError (404)         // Resource not found
ConflictError (409)         // Resource already exists
AppError (500)              // Generic server error
```

## 📦 Dependencies

### Production
- `express` - Web framework
- `@prisma/client` - Database ORM
- `jsonwebtoken` - JWT generation/verification
- `bcryptjs` - Password hashing
- `express-validator` - Input validation
- `dotenv` - Environment configuration

### Development
- `typescript` - Type safety
- `ts-node` - TypeScript execution
- `eslint` - Code linting
- `prettier` - Code formatting
- `vitest` - Testing framework

## 🔄 Data Flow

```
Request → Middleware (Auth, Validation) → Controller → Service → Repository → Database
         ↓
       Response ← Formatting ← Business Logic ← Data Access
```

## 🌟 Best Practices Implemented

- ✅ Separation of concerns (Controllers, Services, Repositories)
- ✅ Input validation on all endpoints
- ✅ Comprehensive error handling
- ✅ Type-safe with TypeScript strict mode
- ✅ Environment configuration
- ✅ Password security (bcryptjs)
- ✅ JWT expiration
- ✅ Database transactions (through Prisma)
- ✅ Graceful shutdown handling
- ✅ Request logging
- ✅ CORS configuration
- ✅ API versioning ready

## 📖 Rate Limiting (Optional Enhancement)

Consider adding rate limiting for production:

```bash
npm install express-rate-limit
```

## 🐳 Docker Support (Optional)

Create `Dockerfile` for containerization:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

## 📝 License

MIT

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Run tests and linting
4. Submit pull request

## 💡 Future Enhancements

- [ ] GraphQL API
- [ ] Caching (Redis)
- [ ] Rate limiting
- [ ] Audit logging
- [ ] Two-factor authentication
- [ ] Budget management
- [ ] Recurring transactions
- [ ] Export to CSV/PDF
- [ ] Mobile app integration
- [ ] Analytics dashboard
