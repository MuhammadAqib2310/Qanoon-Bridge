# QanoonBridge Server

Backend API server for QanoonBridge platform.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Update `.env` file with your database credentials:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=qanoonbridge
DB_USER=postgres
DB_PASSWORD=your_password_here
```

### 3. Create Database
```bash
# Using psql
psql -U postgres
CREATE DATABASE qanoonbridge;
\q
```

### 4. Run Migrations
```bash
npm run migrate
```

### 5. Run Seeds
```bash
npm run seed
```

### 6. Start Server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

## Default Credentials

After running seeds, you can login with:
- **Email:** admin@qanoonbridge.com
- **Password:** admin123

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `GET /api/v1/auth/me` - Get current user

### Cases
- `POST /api/v1/cases` - Create case
- `GET /api/v1/cases` - List cases
- `GET /api/v1/cases/my` - My cases
- `GET /api/v1/cases/:id` - Get case details

### More endpoints coming soon...

## Database Schema

The database includes the following tables:
- tenants
- roles
- permissions
- role_permissions
- users
- geographic_zones
- cases
- case_documents
- case_comments
- case_aggregations
- lawyer_profiles
- lawyer_service_areas
- notifications
- audit_logs

## Tech Stack

- Node.js + Express.js
- PostgreSQL
- Knex.js (migrations & queries)
- JWT (authentication)
- bcryptjs (password hashing)
- Joi (validation)
- Winston (logging)
