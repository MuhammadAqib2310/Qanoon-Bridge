# QanoonBridge - Complete Setup Guide

## Phase 1 & 2 Foundation - COMPLETED ✅

This guide will help you complete the setup and start development.

---

## What Has Been Built

### ✅ Database Schema (14 Migration Files)
All tables created with proper relationships:
1. `tenants` - Multi-tenant support
2. `roles` - Role definitions
3. `permissions` - Permission definitions
4. `role_permissions` - Role-permission mapping
5. `users` - User accounts
6. `geographic_zones` - Pakistan cities/districts
7. `case_aggregations` - Case grouping
8. `cases` - Legal cases
9. `lawyer_profiles` - Lawyer information with geofencing
10. `lawyer_service_areas` - Additional coverage zones
11. `case_documents` - File attachments
12. `case_comments` - Case discussions
13. `notifications` - User notifications
14. `audit_logs` - Activity tracking

### ✅ Seed Data (4 Seed Files)
1. Roles & Permissions (RBAC system)
2. Default Tenant
3. Super Admin User
4. Geographic Zones (25 major cities across Pakistan)

### ✅ Backend Structure
```
server/
├── src/
│   ├── config/          ✅ DB, env, constants
│   ├── middleware/      ✅ Auth, RBAC, tenant resolver, validation, error handler
│   ├── routes/          ✅ All 8 route files (auth fully implemented, others placeholder)
│   ├── controllers/     ✅ Auth controller
│   ├── services/        ✅ Auth service
│   ├── validators/      ✅ Auth validator (Joi schemas)
│   ├── utils/           ✅ JWT, hash, geo, logger
│   └── app.js           ✅ Express app with all middleware
├── migrations/          ✅ 14 migration files
├── seeds/               ✅ 4 seed files
├── .env                 ✅ Environment configuration
├── knexfile.js          ✅ Knex configuration
└── package.json         ✅ All dependencies installed
```

---

## Setup Steps

### Step 1: Install PostgreSQL

**Windows:**
1. Download from: https://www.postgresql.org/download/windows/
2. Run installer (default port: 5432)
3. Set password for `postgres` user
4. Remember this password!

**Verify Installation:**
```bash
psql --version
```

### Step 2: Create Database

Open Command Prompt or PowerShell:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE qanoonbridge;

# Exit
\q
```

### Step 3: Update Environment Variables

Edit `server/.env` file:
```env
DB_PASSWORD=your_actual_postgres_password_here
```

### Step 4: Run Migrations

```bash
cd server
npm run migrate
```

Expected output:
```
Batch 1 run: 14 migrations
```

### Step 5: Run Seeds

```bash
npm run seed
```

Expected output:
```
Ran 4 seed files
Super Admin created: admin@qanoonbridge.com / admin123
Inserted 25 geographic zones
```

### Step 6: Start Server

```bash
npm run dev
```

Expected output:
```
🚀 Server running on http://localhost:5000
```

---

## Testing the API

### 1. Health Check
```bash
curl http://localhost:5000/health
```

### 2. Register a Citizen
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "citizen@test.com",
    "password": "password123",
    "full_name": "Test Citizen",
    "phone": "+923001234567",
    "role": "citizen"
  }'
```

### 3. Register a Lawyer
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "lawyer@test.com",
    "password": "password123",
    "full_name": "Test Lawyer",
    "phone": "+923001234567",
    "role": "lawyer",
    "bar_license_no": "LAH-2024-12345",
    "specialization": "Criminal Law",
    "experience_years": 5,
    "service_city": "Lahore",
    "service_district": "Lahore",
    "service_province": "Punjab"
  }'
```

### 4. Login
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@qanoonbridge.com",
    "password": "admin123"
  }'
```

Save the `accessToken` from response.

### 5. Get Current User
```bash
curl http://localhost:5000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

---

## Default Accounts

After running seeds:

| Role | Email | Password | Status |
|------|-------|----------|--------|
| Super Admin | admin@qanoonbridge.com | admin123 | Active |

---

## Next Steps (Phase 2 Remaining Tasks)

According to TEAM_WORK_DIVISION.md, you still need to implement:

### Backend APIs (Member 1 - You)
- [ ] 2.8 - All Case CRUD API endpoints
- [ ] 2.9 - All User management API endpoints
- [ ] 2.10 - All Lawyer management API endpoints
- [ ] 2.11 - Geofencing API endpoints (nearby lawyers, zone matching)
- [ ] 2.12 - Aggregation API endpoints
- [ ] 2.13 - Tenant management API endpoints (Super Admin)
- [ ] 2.14 - Analytics API endpoints
- [ ] 2.15 - Notification system backend

### Frontend Setup (Member 1 - You)
- [ ] 2.5 - Build basic frontend auth pages (Login, Register)
- [ ] 2.6 - React AuthContext with token management
- [ ] 2.7 - Protected route components (role-based guards)

---

## Project Structure Summary

```
QanoonBridge/
├── client/              # React frontend (Vite) - Basic setup done
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/              # Node.js backend - Phase 1 COMPLETE ✅
│   ├── src/
│   │   ├── config/      ✅ Database, environment, constants
│   │   ├── middleware/  ✅ Auth, RBAC, tenant, validation, errors
│   │   ├── routes/      ✅ 8 route files (auth complete, others TODO)
│   │   ├── controllers/ ✅ Auth controller
│   │   ├── services/    ✅ Auth service
│   │   ├── validators/  ✅ Auth validators
│   │   ├── utils/       ✅ JWT, hash, geo, logger
│   │   └── app.js       ✅ Express app
│   ├── migrations/      ✅ 14 database migrations
│   ├── seeds/           ✅ 4 seed files
│   ├── logs/            ✅ Log directory
│   ├── .env             ✅ Environment config
│   ├── knexfile.js      ✅ Knex config
│   └── package.json     ✅ Dependencies
│
├── README.md            ✅ Project overview
├── ROADMAP.md           ✅ Implementation roadmap
├── TEAM_WORK_DIVISION.md ✅ Team responsibilities
└── SETUP_GUIDE.md       ✅ This file
```

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED
```
**Solution:** Make sure PostgreSQL is running:
```bash
# Windows - Check if service is running
services.msc
# Look for "postgresql-x64-XX" service
```

### Migration Error
```
Error: relation "tenants" already exists
```
**Solution:** Rollback and re-run:
```bash
npm run migrate:rollback
npm run migrate
```

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Change PORT in `.env` or kill the process using port 5000

---

## API Documentation

Full API documentation will be available at:
- Swagger UI: `http://localhost:5000/api-docs` (TODO)
- Postman Collection: Coming soon

---

## Support

For issues or questions:
1. Check this guide first
2. Review ROADMAP.md for implementation details
3. Check server logs in `server/logs/`

---

**Status:** Phase 1 Foundation - COMPLETE ✅  
**Next:** Implement remaining Phase 2 APIs and frontend auth pages
