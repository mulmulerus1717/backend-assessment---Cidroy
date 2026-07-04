# Backend Assessment - Express.js + TypeScript

A production-ready backend application built with Express.js, TypeScript, MySQL, and Prisma ORM for a complete store management system with authentication, authorization, and analytics.

---

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Running the Application](#-running-the-application)
- [API Testing](#-api-testing)
- [Postman Collection](#-postman-collection)
- [Docker Setup](#-docker-setup)
- [API Documentation](#-api-documentation)
- [Architecture](#-architecture)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)

---

## 🚀 Features

### Level 1 - Express Fundamentals ✅
- Express.js + TypeScript setup
- Global Logger Middleware (Pino)
- Global Error Handler
- Environment Variable Validation (Zod)
- Health Check API

### Level 2 - Product REST API ✅
- Full CRUD Operations
- Pagination & Search
- Validation with Zod
- Soft Delete
- Proper Status Codes
- Service & Repository Layers

### Level 3 - Store Management System ✅
- Complete Database Design (8 Tables)
- Store Analytics APIs
- Optimized SQL Queries
- Database Indexes
- Monthly Reports

### Level 4 - Authentication & Authorization ✅
- JWT Authentication
- Refresh Token Rotation
- RBAC (Admin, Manager, Staff)
- Password Hashing with bcrypt
- Protected Routes

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| Runtime | Node.js 22+ |
| Framework | Express.js |
| Language | TypeScript |
| Database | MySQL |
| ORM | Prisma |
| Authentication | JWT + Refresh Token |
| Password Hashing | bcrypt |
| Validation | Zod |
| Logging | Pino |
| Documentation | Swagger (OpenAPI) |
| Deployment | Docker & Docker Compose |

---

## 📦 Installation

### Prerequisites
- Node.js 22+ ([Download](https://nodejs.org/))
- MySQL 8.0+ ([Download](https://www.mysql.com/))
- Git ([Download](https://git-scm.com/))
- Docker (optional)

### Step-by-Step Setup

#### Step 1. Clone the Repository
```bash
git clone https://github.com/mulmulerus1717/backend-assessment---Cidroy.git
cd backend-assessment---Cidroy


Step 2. Install Dependencies
npm install


Step 3. Set Up Environment Variables
# Copy the example environment file
cp .env.example .env

Open .env and update with your credentials:

env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration - Update this with your MySQL credentials
DATABASE_URL="mysql://root:your_password@localhost:3306/backend_assessment"

# JWT Configuration - Change these to your own secrets (min 32 chars)
JWT_ACCESS_SECRET=your-super-secret-access-key-at-least-32-characters
JWT_REFRESH_SECRET=your-super-secret-refresh-key-at-least-32-characters
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info


Step 4. Create Database
Open MySQL and create the database:

sql
CREATE DATABASE backend_assessment;


Step 5. Generate Prisma Client
bash
npx prisma generate


Step 6. Run Database Migrations
bash
npx prisma migrate dev --name init


Step 7. (Optional) Seed Database with Test Data
bash
# You can use Prisma Studio to add data manually
npx prisma studio


Step 8. Start the Application
bash
# Development mode
npm run dev

# Production mode
npm run build
npm start


Step 9. Access the Application
API Base URL: http://localhost:3000/api

Health Check: http://localhost:3000/health

Swagger Docs: http://localhost:3000/api/docs

Prisma Studio: http://localhost:5555



Environment Variables
Variable	Description	Required	Default
NODE_ENV	Environment	No	development
PORT	Server port	No	3000
DATABASE_URL	MySQL connection string	Yes	-
JWT_ACCESS_SECRET	JWT access token secret (32+ chars)	Yes	-
JWT_REFRESH_SECRET	JWT refresh token secret (32+ chars)	Yes	-
JWT_ACCESS_EXPIRY	Access token expiry	No	15m
JWT_REFRESH_EXPIRY	Refresh token expiry	No	7d
BCRYPT_ROUNDS	Password hashing rounds	No	12
RATE_LIMIT_WINDOW_MS	Rate limit window in ms	No	900000
RATE_LIMIT_MAX_REQUESTS	Max requests per window	No	100
CORS_ORIGIN	Allowed CORS origin	No	http://localhost:3000
LOG_LEVEL	Logging level	No	info





Database URL Format
text
mysql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME

# Examples:
# Local MySQL with password
mysql://root:password123@localhost:3306/backend_assessment

# Local MySQL without password (XAMPP)
mysql://root:@localhost:3306/backend_assessment

# Docker MySQL
mysql://appuser:apppassword@mysql:3306/backend_assessment