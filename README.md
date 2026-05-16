# Swift Cart - Backend

This is the backend API for the **Swift Cart** e-commerce application. It is built with Node.js, Express, and Prisma ORM, providing a RESTful API for user management, product catalog, cart operations, and order processing.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Authentication**: JSON Web Tokens (JWT)

## Prerequisites
- Node.js (v18+)
- PostgreSQL (or Docker to run a database instance)

## Getting Started

### 1. Installation
Navigate to the backend directory and install dependencies:
```bash
npm install
```

### 2. Environment Setup
Copy the `.env.example` file to `.env` and fill in your database credentials and JWT secret:
```bash
cp .env.example .env
```
Update the values in `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/my_database?schema=public"
JWT_SECRET="your_super_secret_key"
```

### 3. Database Migration
Run the Prisma migrations to set up the database schema:
```bash
npx prisma migrate dev
```

### 4. Running the Server
To start the server in development mode with live reload:
```bash
npm run dev
```
To start the server in production mode:
```bash
npm start
```

## API Documentation
The API documentation is available in the `openapi.yaml` file in the root of the backend directory. You can use Swagger UI or similar tools to view it.
Key endpoints include:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/products` - List products
- `GET /api/cart` - View cart
- `POST /api/orders` - Place an order

## Project Structure
- `controllers/`: Handles request logic.
- `routes/`: Defines API routes.
- `middleware/`: Custom middleware (e.g., auth).
- `prisma/`: Prisma schema and migrations.
