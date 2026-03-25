# Eco REST API

A production-ready REST API built with **Node.js**, **Express**, and **MongoDB** — featuring JWT authentication with refresh token rotation, role-based access control, Swagger documentation, and a complete security middleware stack.

## Tech stack

| Layer      | Technology                               |
| ---------- | ---------------------------------------- |
| Runtime    | Node.js                                  |
| Framework  | Express 5                                |
| Database   | MongoDB via Mongoose                     |
| Auth       | JWT (access + refresh tokens)            |
| Validation | express-validator                        |
| Docs       | Swagger UI (`/api-docs`)                 |
| Logging    | Winston                                  |
| Testing    | Jest + Supertest + mongodb-memory-server |

## Features

- **JWT auth** — access token + refresh token with rotation on every refresh
- **RBAC** — role-based authorization middleware (user / manager / admin)
- **Security hardening** — Helmet, CORS policy, rate limiting (20 req/15min on auth, 200 req/15min on API), mongo-sanitize (blocks `$` operator injection), response compression
- **Swagger docs** — auto-generated API reference at `/api-docs`
- **Structured logging** — Winston with log levels per environment
- **Input validation** — express-validator on all auth and resource routes
- **Centralized error handling** — consistent JSON error shape across all routes
- **Test suite** — unit and integration tests with in-memory MongoDB (no external DB required)

## Project structure

```
src/
├── server.js               # Entry point — starts HTTP server
├── app.js                  # Express app — middleware + routes setup
├── config/                 # DB connection, env config
├── controllers/
│   ├── auth.controller.js  # signup, signin, refresh, logout
│   ├── category.controller.js
│   └── product.controller.js
├── middlewares/
│   ├── authorization.middleware.js  # JWT + role guard
│   ├── validation.middleware.js     # express-validator rules
│   ├── cors.middleware.js
│   └── error.middleware.js          # global error handler
├── models/
│   ├── user.model.js
│   ├── role.model.js
│   ├── product.model.js
│   ├── category.model.js
│   └── refreshToken.model.js
├── routes/
│   ├── auth.routes.js
│   ├── category.routes.js
│   └── product.routes.js
├── swagger/                # Swagger schema definitions
└── utils/
    ├── jwt.helper.js       # token generation and verification
    ├── logger.js           # Winston logger
    └── errors.js           # custom error classes
```

## Quick start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone and install

```bash
git clone https://github.com/TechSingou/eco-rest-api.git
cd eco-rest-api
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/eco_api
JWT_ACCESS_SECRET=replace_with_strong_secret_min_32_chars
JWT_REFRESH_SECRET=replace_with_another_strong_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:3000
```

### 3. Run

```bash
# Development (auto-reload)
npm run start:dev

# Production
npm start
```

API: `http://localhost:3000`
Swagger: `http://localhost:3000/api-docs/`

## API endpoints

### Auth (`/api/v1/auth`)

| Method | Path       | Auth         | Description                             |
| ------ | ---------- | ------------ | --------------------------------------- |
| POST   | `/signup`  | Public       | Register a new user                     |
| POST   | `/signin`  | Public       | Login — returns access + refresh tokens |
| POST   | `/refresh` | Public       | Rotate refresh token, get new pair      |
| POST   | `/logout`  | Bearer token | Revoke current refresh token            |

### Categories (`/api/v1/categories`)

| Method | Path   | Auth         | Description           |
| ------ | ------ | ------------ | --------------------- |
| GET    | `/`    | Public       | List all categories   |
| GET    | `/:id` | Public       | Get a single category |
| POST   | `/`    | Bearer token | Create a category     |
| PUT    | `/:id` | Bearer token | Update a category     |
| DELETE | `/:id` | Bearer token | Delete a category     |

### Products (`/api/v1/products`)

| Method | Path   | Auth         | Description          |
| ------ | ------ | ------------ | -------------------- |
| GET    | `/`    | Public       | List all products    |
| GET    | `/:id` | Public       | Get a single product |
| POST   | `/`    | Bearer token | Create a product     |
| PUT    | `/:id` | Bearer token | Update a product     |
| DELETE | `/:id` | Bearer token | Delete a product     |

## Authentication flow

```
POST /api/v1/auth/signup   →  201 { id, username, email }
POST /api/v1/auth/signin   →  200 { accessToken, refreshToken }

# Use access token on protected routes:
Authorization: Bearer <accessToken>

# When access token expires (15 min):
POST /api/v1/auth/refresh
Body: { refreshToken: "..." }
→  200 { accessToken, refreshToken }   (old token is revoked)
```

## Running tests

```bash
# All tests
npm test

# With coverage report
npm run test:coverage
```

Tests use `mongodb-memory-server` — no external MongoDB instance required.

## Author

**Singou Dembele** — [GitHub](https://github.com/TechSingou) · [LinkedIn](https://www.linkedin.com/in/singou-k-dembele/)
