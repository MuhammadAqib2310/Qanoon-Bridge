# QanoonBridge — Multi-Tenant Dashboard Implementation Roadmap

> **Version:** 2.0  
> **Date:** 2026-03-01  
> **Tech Stack:** React.js · Node.js (Express) · PostgreSQL (PostGIS)  
> **Architecture:** Multi-Tenant · Role-Based Access Control (RBAC) · Geofencing

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture Overview](#2-system-architecture-overview)
3. [Multi-Tenancy Strategy](#3-multi-tenancy-strategy)
4. [Role-Based Access Control (RBAC)](#4-role-based-access-control-rbac)
5. [Geofencing & Location-Based Matching](#5-geofencing--location-based-matching)
6. [Database Schema Design (SQL)](#6-database-schema-design-sql)
7. [Backend Architecture (Node.js)](#7-backend-architecture-nodejs)
8. [Frontend Architecture (React.js)](#8-frontend-architecture-reactjs)
9. [Authentication & Authorization Flow](#9-authentication--authorization-flow)
10. [API Specification](#10-api-specification)
11. [Case Lifecycle Workflow](#11-case-lifecycle-workflow)
12. [Project Folder Structure](#12-project-folder-structure)
13. [Phased Implementation Plan](#13-phased-implementation-plan)
14. [Testing Strategy](#14-testing-strategy)
15. [Deployment Strategy](#15-deployment-strategy)
16. [Security Checklist](#16-security-checklist)

---

## 1. Executive Summary

**QanoonBridge** is a legal-tech platform designed to bridge the gap between Pakistani citizens and the legal system. This roadmap defines the full-stack implementation plan for a **multi-tenant dashboard** with **role-based access control (RBAC)**.

### Core Objectives

| # | Objective | Description |
|---|-----------|-------------|
| 1 | **Multi-Tenant Isolation** | Each organization/law-firm/NGO operates in an isolated tenant with shared infrastructure |
| 2 | **Role-Based Dashboards** | Distinct UI and permissions for Citizen, Lawyer, Admin, and Super Admin |
| 3 | **Geofencing & Proximity Matching** | Location-aware lawyer suggestions — users see lawyers from their area/nearby areas first |
| 4 | **Case Management Workflow** | Structured lifecycle: Submission → Validation → Assignment → Aggregation → Resolution |
| 5 | **Scalable Architecture** | Clean separation of concerns across frontend, backend, and database layers |
| 6 | **Security First** | JWT auth, input sanitization, encrypted data, audit logging |

---

## 2. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                     React.js (Vite)                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │
│  │ Citizen   │  │ Lawyer   │  │  Admin   │  │  Super Admin  │   │
│  │ Dashboard │  │ Dashboard│  │ Dashboard│  │   Dashboard   │   │
│  └──────────┘  └──────────┘  └──────────┘  └───────────────┘   │
└────────────────────────┬────────────────────────────────────────┘
                         │  HTTPS (REST API)
┌────────────────────────▼────────────────────────────────────────┐
│                      API GATEWAY LAYER                          │
│                   Node.js + Express.js                           │
│  ┌────────────┐  ┌────────────┐  ┌──────────────────────────┐  │
│  │ Auth       │  │ Tenant     │  │ RBAC Middleware           │  │
│  │ Middleware  │  │ Resolver   │  │ (Permission Guard)       │  │
│  └────────────┘  └────────────┘  └──────────────────────────┘  │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐ ┌───────────┐ │
│  │ Auth       │  │ Case       │  │ Lawyer     │ │ Admin     │ │
│  │ Routes     │  │ Routes     │  │ Routes     │ │ Routes    │ │
│  └────────────┘  └────────────┘  └────────────┘ └───────────┘ │
└────────────────────────┬────────────────────────────────────────┘
                         │  SQL Queries (Knex.js / Sequelize)
┌────────────────────────▼────────────────────────────────────────┐
│                     DATABASE LAYER                              │
│               PostgreSQL / MySQL (SQL)                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────────────────┐   │
│  │ Tenants    │  │ Users      │  │ Cases                  │   │
│  │ Table      │  │ Table      │  │ Table                  │   │
│  └────────────┘  └────────────┘  └────────────────────────┘   │
│  ┌────────────┐  ┌────────────┐  ┌────────────────────────┐   │
│  │ Roles &    │  │ Case       │  │ Audit                  │   │
│  │ Permissions│  │ Aggregation│  │ Logs                   │   │
│  └────────────┘  └────────────┘  └────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Multi-Tenancy Strategy

### Approach: **Shared Database, Tenant Column Isolation**

Every data table includes a `tenant_id` foreign key. All queries are automatically scoped by tenant through middleware.

| Strategy | Pros | Cons | **Our Choice** |
|----------|------|------|----------------|
| Separate DB per tenant | Full isolation | High cost, complex migrations | ❌ |
| Separate schema per tenant | Good isolation | Migration complexity | ❌ |
| **Shared DB + tenant_id column** | **Cost-effective, simple** | **Needs careful query scoping** | ✅ |

### Tenant Resolution Flow

```
Request → Extract tenant from JWT/subdomain/header
        → Inject tenant_id into request context
        → All DB queries automatically filter by tenant_id
        → Response scoped to tenant data only
```

### Tenant Table Design

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID (PK) | Unique tenant identifier |
| `name` | VARCHAR(100) | Organization / firm name |
| `slug` | VARCHAR(50) UNIQUE | URL-friendly identifier (e.g., `lahore-legal-aid`) |
| `domain` | VARCHAR(255) | Custom domain (optional) |
| `plan` | ENUM | `free`, `basic`, `premium` |
| `status` | ENUM | `active`, `suspended`, `trial` |
| `settings` | JSON | Tenant-specific configuration |
| `created_at` | TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | Last update timestamp |

---

## 4. Role-Based Access Control (RBAC)

### 4.1 Role Hierarchy

```
Super Admin (Platform Owner)
    │
    ├── Admin (Tenant-Level Administrator)
    │       │
    │       ├── Lawyer (Verified Legal Professional)
    │       │
    │       └── Citizen (End User / Case Submitter)
    │
    └── Moderator (Content & Case Reviewer) [Future]
```

### 4.2 Role Definitions & Permissions Matrix

| Permission | Citizen | Lawyer | Admin | Super Admin |
|------------|:-------:|:------:|:-----:|:-----------:|
| Submit a case | ✅ | ❌ | ❌ | ❌ |
| View own cases | ✅ | ❌ | ✅ | ✅ |
| Track case status | ✅ | ✅ | ✅ | ✅ |
| Browse available cases | ❌ | ✅ | ✅ | ✅ |
| Accept / pick a case | ❌ | ✅ | ❌ | ❌ |
| Update case progress | ❌ | ✅ | ✅ | ✅ |
| Upload documents | ✅ | ✅ | ✅ | ✅ |
| Verify lawyers | ❌ | ❌ | ✅ | ✅ |
| Manage users (tenant) | ❌ | ❌ | ✅ | ✅ |
| View analytics (tenant) | ❌ | ❌ | ✅ | ✅ |
| Aggregate cases | ❌ | ❌ | ✅ | ✅ |
| Manage tenants | ❌ | ❌ | ❌ | ✅ |
| Manage global settings | ❌ | ❌ | ❌ | ✅ |
| View platform analytics | ❌ | ❌ | ❌ | ✅ |
| Manage plans & billing | ❌ | ❌ | ❌ | ✅ |

### 4.3 Permission Schema (Granular)

Permissions are stored in the database, not hard-coded:

```
roles              →  role_permissions  →  permissions
(admin, lawyer..)     (mapping table)      (case.create, user.verify..)
```

This enables **dynamic permission assignment** without code changes.

---

## 5. Geofencing & Location-Based Matching

### 5.1 Concept Overview

Geofencing in QanoonBridge ensures that **citizens are matched with lawyers from their own area or nearby areas**. When a user submits a case, the system captures their location and suggests lawyers who operate within that geographic zone.

### 5.2 How It Works

```
User Submits Case
   → Location captured (city, district, province, optional coordinates)
   → System queries lawyer_profiles + user_locations
   → Filters lawyers by:
       1. Same city (highest priority)
       2. Same district (medium priority)
       3. Same province (lower priority)
       4. Radius-based (if coordinates available)
   → Results ranked: distance → specialization match → rating → availability
   → Top matches suggested to Admin for assignment
   → Citizen can view nearby lawyers on map
```

### 5.3 Geographic Zone Hierarchy (Pakistan)

| Level | Examples | Matching Priority |
|-------|---------|-------------------|
| **City/Town** | Lahore, Faisalabad, Multan | 🟢 Highest — same city |
| **District** | Lahore District, Kasur, Sheikhupura | 🟡 Medium — nearby district |
| **Division** | Lahore Division, Rawalpindi Division | 🟠 Lower — same division |
| **Province** | Punjab, Sindh, KPK, Balochistan | 🔴 Fallback — same province |

### 5.4 Matching Algorithm

```
Input: case.city, case.district, case.province, case.category

Step 1: Find lawyers WHERE lawyer.service_city = case.city
         AND lawyer.specialization matches case.category
         AND lawyer.verification_status = 'verified'
         ORDER BY rating DESC, experience_years DESC

Step 2: If insufficient results → expand to same district
Step 3: If still insufficient → expand to same province
Step 4: (Optional) If coordinates exist → Haversine distance calc within radius

Output: Ranked list of matching lawyers with distance/zone info
```

### 5.5 Lawyer Service Area Registration

During registration, lawyers define where they can serve:

| Field | Required | Description |
|-------|----------|-------------|
| `service_city` | ✅ Yes | Primary city where lawyer practices |
| `service_district` | ✅ Yes | District of practice |
| `service_province` | ✅ Yes | Province |
| `additional_cities` | ❌ Optional | Other cities lawyer is willing to cover |
| `max_radius_km` | ❌ Optional | Maximum distance willing to travel |
| `latitude` / `longitude` | ❌ Optional | Precise office coordinates |

### 5.6 User Location Capture

During case submission, the citizen provides:

| Field | Required | Description |
|-------|----------|-------------|
| `city` | ✅ Yes | City where the issue occurred |
| `district` | ✅ Yes | District |
| `province` | ✅ Yes | Province |
| `address` | ❌ Optional | Street address |
| `latitude` / `longitude` | ❌ Optional | Auto-detected or manual coordinates |

### 5.7 Geofencing in the Dashboard

| Role | Geofencing Feature |
|------|---------------------|
| **Citizen** | See nearby lawyers on map, lawyer suggestions based on area |
| **Lawyer** | See available cases in their service area, distance indicator |
| **Admin** | Coverage heatmap, lawyer distribution by area, assign by proximity |
| **Super Admin** | Platform-wide geographic analytics, coverage gaps |

---

## 6. Database Schema Design (SQL)

### 6.1 Entity Relationship Diagram (ERD Summary)

```
tenants ─────┬──── users ──────┬──── cases
             │                 │       │
             │                 │       ├── case_documents
             │                 │       ├── case_comments
             │                 │       └── case_aggregations
             │                 │
             ├──── roles ──────┤
             │        │        │
             │  role_permissions
             │        │
             │   permissions
             │
             ├──── lawyer_profiles ──── lawyer_service_areas
             │
             ├──── geographic_zones (cities, districts, provinces)
             │
             └──── audit_logs
```

### 6.2 Core Tables

#### `tenants`
```sql
CREATE TABLE tenants (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(100) NOT NULL,
    slug            VARCHAR(50) UNIQUE NOT NULL,
    domain          VARCHAR(255),
    plan            VARCHAR(20) DEFAULT 'free' CHECK (plan IN ('free','basic','premium')),
    status          VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','suspended','trial')),
    settings        JSONB DEFAULT '{}',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `users`
```sql
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(20),
    cnic            VARCHAR(15),  -- Pakistani National ID
    avatar_url      VARCHAR(500),
    role_id         UUID NOT NULL REFERENCES roles(id),
    is_verified     BOOLEAN DEFAULT FALSE,
    is_active       BOOLEAN DEFAULT TRUE,
    last_login      TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);
CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_role ON users(role_id);
```

#### `roles`
```sql
CREATE TABLE roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID REFERENCES tenants(id) ON DELETE CASCADE,  -- NULL = global role
    name            VARCHAR(50) NOT NULL,
    display_name    VARCHAR(100) NOT NULL,
    description     TEXT,
    is_system       BOOLEAN DEFAULT FALSE,  -- System roles cannot be deleted
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `permissions`
```sql
CREATE TABLE permissions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resource        VARCHAR(50) NOT NULL,   -- e.g. 'case', 'user', 'tenant'
    action          VARCHAR(50) NOT NULL,   -- e.g. 'create', 'read', 'update', 'delete'
    description     TEXT,
    UNIQUE(resource, action)
);
```

#### `role_permissions`
```sql
CREATE TABLE role_permissions (
    role_id         UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);
```

#### `cases`
```sql
CREATE TABLE cases (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    submitted_by    UUID NOT NULL REFERENCES users(id),
    assigned_lawyer UUID REFERENCES users(id),
    title           VARCHAR(255) NOT NULL,
    description     TEXT NOT NULL,
    category        VARCHAR(50) NOT NULL,  -- fraud, cybercrime, harassment, labour, family, etc.
    sub_category    VARCHAR(50),
    priority        VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low','medium','high','critical')),
    status          VARCHAR(30) DEFAULT 'submitted'
                    CHECK (status IN ('submitted','under_review','validated','assigned',
                                      'in_progress','aggregated','resolved','closed','rejected')),
    location_city   VARCHAR(100),
    location_province VARCHAR(50),
    aggregation_id  UUID REFERENCES case_aggregations(id),
    meta            JSONB DEFAULT '{}',
    submitted_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at     TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_cases_tenant ON cases(tenant_id);
CREATE INDEX idx_cases_status ON cases(status);
CREATE INDEX idx_cases_category ON cases(category);
CREATE INDEX idx_cases_lawyer ON cases(assigned_lawyer);
```

#### `case_documents`
```sql
CREATE TABLE case_documents (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id         UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    uploaded_by     UUID NOT NULL REFERENCES users(id),
    file_name       VARCHAR(255) NOT NULL,
    file_url        VARCHAR(500) NOT NULL,
    file_type       VARCHAR(50),
    file_size       INTEGER,   -- bytes
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `case_comments`
```sql
CREATE TABLE case_comments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id         UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    author_id       UUID NOT NULL REFERENCES users(id),
    content         TEXT NOT NULL,
    is_internal     BOOLEAN DEFAULT FALSE,  -- internal = visible to lawyer/admin only
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `case_aggregations`
```sql
CREATE TABLE case_aggregations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    title           VARCHAR(255) NOT NULL,
    category        VARCHAR(50) NOT NULL,
    description     TEXT,
    status          VARCHAR(30) DEFAULT 'open' CHECK (status IN ('open','active','filed','closed')),
    case_count      INTEGER DEFAULT 0,
    lead_lawyer     UUID REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### `lawyer_profiles` (with geofencing fields)
```sql
CREATE TABLE lawyer_profiles (
    user_id         UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    bar_license_no  VARCHAR(50),
    specialization  VARCHAR(100),
    experience_years INTEGER DEFAULT 0,
    bio             TEXT,
    -- Geofencing: primary service location
    service_city    VARCHAR(100),
    service_district VARCHAR(100),
    service_province VARCHAR(50),
    office_latitude  DECIMAL(10,7),
    office_longitude DECIMAL(10,7),
    max_radius_km   INTEGER DEFAULT 50,
    -- Verification
    verification_status VARCHAR(20) DEFAULT 'pending'
                    CHECK (verification_status IN ('pending','verified','rejected')),
    verified_by     UUID REFERENCES users(id),
    verified_at     TIMESTAMP,
    cases_handled   INTEGER DEFAULT 0,
    rating          DECIMAL(3,2) DEFAULT 0.00
);
CREATE INDEX idx_lawyer_city ON lawyer_profiles(service_city);
CREATE INDEX idx_lawyer_district ON lawyer_profiles(service_district);
CREATE INDEX idx_lawyer_province ON lawyer_profiles(service_province);
```

#### `lawyer_service_areas` (additional coverage zones)
```sql
CREATE TABLE lawyer_service_areas (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lawyer_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    city            VARCHAR(100) NOT NULL,
    district        VARCHAR(100),
    province        VARCHAR(50) NOT NULL,
    is_primary      BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_service_area_city ON lawyer_service_areas(city);
```

#### `geographic_zones` (Pakistan locations reference)
```sql
CREATE TABLE geographic_zones (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    province        VARCHAR(50) NOT NULL,
    division        VARCHAR(100),
    district        VARCHAR(100) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    latitude        DECIMAL(10,7),
    longitude       DECIMAL(10,7),
    UNIQUE(province, district, city)
);
CREATE INDEX idx_geo_province ON geographic_zones(province);
CREATE INDEX idx_geo_city ON geographic_zones(city);
```

#### `audit_logs`
```sql
CREATE TABLE audit_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID REFERENCES tenants(id),
    user_id         UUID REFERENCES users(id),
    action          VARCHAR(100) NOT NULL,     -- e.g. 'case.created', 'user.verified'
    resource_type   VARCHAR(50),
    resource_id     UUID,
    old_values      JSONB,
    new_values      JSONB,
    ip_address      VARCHAR(45),
    user_agent      TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
```

#### `notifications`
```sql
CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id       UUID NOT NULL REFERENCES tenants(id),
    user_id         UUID NOT NULL REFERENCES users(id),
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    type            VARCHAR(30) DEFAULT 'info',  -- info, success, warning, error
    is_read         BOOLEAN DEFAULT FALSE,
    link            VARCHAR(500),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 7. Backend Architecture (Node.js)

### 7.1 Core Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Node.js 20+ | Server runtime |
| Framework | Express.js | HTTP routing & middleware |
| ORM / Query Builder | Knex.js | SQL query builder + migrations |
| Auth | jsonwebtoken + bcrypt | JWT tokens & password hashing |
| Validation | Joi / Zod | Request body validation |
| File Upload | Multer + S3/local | Document uploads |
| Email | Nodemailer | Transactional emails |
| Logging | Winston | Structured logging |
| Rate Limiting | express-rate-limit | API rate limiting |

### 7.2 Middleware Pipeline

```
Request
  → cors()
  → helmet() (security headers)
  → express.json() (body parser)
  → rateLimiter()
  → authMiddleware() (JWT verification)
  → tenantResolver() (extract & inject tenant_id)
  → rbacGuard(permission) (check permission)
  → routeHandler()
  → errorHandler()
Response
```

### 7.3 Key Middleware Details

**Tenant Resolver Middleware:**
```
1. Extract tenant slug from JWT token (or subdomain/header)
2. Query tenants table to verify tenant exists & is active
3. Attach tenant_id to req.tenant
4. All subsequent DB queries use req.tenant.id as filter
```

**RBAC Guard Middleware:**
```
1. Read user's role_id from JWT
2. Query role_permissions + permissions tables
3. Check if required permission exists for user's role
4. Allow or deny (403 Forbidden)
```

---

## 8. Frontend Architecture (React.js)

### 8.1 Core Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | React 18+ (Vite) | UI framework |
| Routing | React Router v6 | Client-side routing |
| State | React Context + useReducer (or Zustand) | Global state management |
| HTTP | Axios | API communication |
| Forms | React Hook Form + Zod | Form handling & validation |
| UI Library | Shadcn/ui or Ant Design | Pre-built components |
| Charts | Recharts | Dashboard analytics |
| Icons | Lucide React | Icon set |
| Toast | React Hot Toast | Notifications |

### 8.2 Route Structure (Role-Based)

```
/                           → Landing Page (public)
/login                      → Login Page
/register                   → Registration (citizen/lawyer selection)
/forgot-password            → Password recovery

/citizen/                   → Citizen Dashboard Layout
  ├── dashboard             → Overview, my cases summary
  ├── cases/new             → Submit new case
  ├── cases/:id             → Case detail & tracking
  ├── documents             → My documents
  ├── notifications         → Notifications
  └── profile               → Profile settings

/lawyer/                    → Lawyer Dashboard Layout
  ├── dashboard             → Overview, assigned cases, stats
  ├── cases/available       → Browse available cases
  ├── cases/:id             → Case detail & management
  ├── documents             → Case documents
  ├── notifications         → Notifications
  └── profile               → Profile & verification status

/admin/                     → Admin Dashboard Layout
  ├── dashboard             → Tenant analytics overview
  ├── users                 → User management (list, verify, activate)
  ├── users/:id             → User detail
  ├── cases                 → All cases management
  ├── cases/:id             → Case detail & operations
  ├── aggregations          → Case aggregation management
  ├── lawyers               → Lawyer verification queue
  ├── reports               → Reports & analytics
  ├── settings              → Tenant settings
  └── audit-logs            → Audit trail

/super-admin/               → Super Admin Dashboard Layout
  ├── dashboard             → Platform-wide analytics
  ├── tenants               → Tenant management (CRUD)
  ├── tenants/:id           → Tenant detail
  ├── users                 → Global user oversight
  ├── plans                 → Plan & billing management
  ├── system-health         → System monitoring
  └── settings              → Platform settings
```

### 8.3 Protected Route Component Logic

```
<ProtectedRoute allowedRoles={['admin', 'super_admin']}>
  1. Check if user is authenticated (valid JWT in storage)
  2. Check if JWT is not expired
  3. Check if user's role is in allowedRoles array
  4. Check if tenant is active
  5. If all pass → render child component
  6. If not authenticated → redirect to /login
  7. If wrong role → redirect to /unauthorized
</ProtectedRoute>
```

---

## 9. Authentication & Authorization Flow

### 9.1 Registration Flow

```
Citizen Registration:
  1. User fills form (name, email, phone, CNIC, password)
  2. Frontend validates with Zod schema
  3. POST /api/auth/register { ...data, role: 'citizen' }
  4. Backend validates, hashes password, creates user record
  5. Email verification sent (optional for MVP)
  6. User redirected to /citizen/dashboard

Lawyer Registration:
  1. Lawyer fills extended form (+ bar license, specialization, bio)
  2. POST /api/auth/register { ...data, role: 'lawyer' }
  3. Backend creates user + lawyer_profile (verification_status: 'pending')
  4. Admin receives notification for verification
  5. Lawyer sees "Pending Verification" state until approved
```

### 9.2 Login Flow

```
1. POST /api/auth/login { email, password, tenant_slug }
2. Backend verifies credentials
3. Backend generates JWT containing:
   {
     userId, tenantId, roleId, roleName,
     permissions: [...], exp: 24h
   }
4. Returns: { accessToken, refreshToken, user: { ... } }
5. Frontend stores tokens, redirects to role-specific dashboard
```

### 9.3 Token Strategy

| Token | Lifetime | Storage | Purpose |
|-------|----------|---------|---------|
| Access Token | 15 minutes | Memory / httpOnly cookie | API authentication |
| Refresh Token | 7 days | httpOnly cookie | Renew access token |

---

## 10. API Specification

### 10.1 API Prefix & Versioning

All endpoints: `BASE_URL/api/v1/...`

### 10.2 Core Endpoints

#### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login |
| POST | `/auth/refresh-token` | Public | Refresh access token |
| POST | `/auth/forgot-password` | Public | Request password reset |
| POST | `/auth/reset-password` | Public | Reset password with token |
| GET | `/auth/me` | Authenticated | Get current user profile |

#### Cases
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/cases` | Citizen | Submit new case |
| GET | `/cases` | Admin, Lawyer | List cases (filterable) |
| GET | `/cases/my` | Citizen | List own cases |
| GET | `/cases/:id` | Owner/Lawyer/Admin | Get case details |
| PATCH | `/cases/:id/status` | Lawyer, Admin | Update case status |
| PATCH | `/cases/:id/assign` | Admin | Assign lawyer to case |
| POST | `/cases/:id/comments` | Authenticated | Add case comment |
| POST | `/cases/:id/documents` | Authenticated | Upload document |

#### Users (Admin)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/users` | Admin | List tenant users |
| GET | `/users/:id` | Admin | User details |
| PATCH | `/users/:id/status` | Admin | Activate/deactivate user |
| PATCH | `/users/:id/role` | Admin | Change user role |

#### Lawyers
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/lawyers` | Admin | List lawyers |
| GET | `/lawyers/pending` | Admin | Pending verification queue |
| PATCH | `/lawyers/:id/verify` | Admin | Verify/reject lawyer |
| GET | `/lawyers/:id/cases` | Lawyer, Admin | Lawyer's case history |

#### Aggregations
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/aggregations` | Admin | Create aggregation group |
| GET | `/aggregations` | Admin | List aggregations |
| PATCH | `/aggregations/:id/cases` | Admin | Add/remove cases |

#### Tenants (Super Admin)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/tenants` | Super Admin | Create tenant |
| GET | `/tenants` | Super Admin | List all tenants |
| PATCH | `/tenants/:id` | Super Admin | Update tenant |
| PATCH | `/tenants/:id/status` | Super Admin | Suspend/activate tenant |

#### Analytics
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/analytics/dashboard` | Admin | Tenant dashboard stats |
| GET | `/analytics/cases` | Admin | Case analytics |
| GET | `/analytics/platform` | Super Admin | Platform-wide stats |

#### Geofencing & Location
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/geofencing/nearby-lawyers` | Citizen, Admin | Get lawyers near a location (city/district/coords) |
| GET | `/geofencing/suggest/:caseId` | Admin | Suggest best-match lawyers for a case by proximity |
| GET | `/geofencing/zones` | Authenticated | List available geographic zones (provinces/cities) |
| GET | `/geofencing/coverage` | Admin | Lawyer coverage heatmap data |
| POST | `/lawyers/:id/service-areas` | Lawyer | Add/update lawyer service areas |
| GET | `/lawyers/:id/service-areas` | Lawyer, Admin | Get lawyer's registered service areas |

---

## 11. Case Lifecycle Workflow

```
┌──────────┐     ┌──────────────┐     ┌───────────┐     ┌──────────┐
│ SUBMITTED│────▶│ UNDER_REVIEW │────▶│ VALIDATED │────▶│ ASSIGNED │
│ (Citizen)│     │   (Admin)    │     │  (Admin)  │     │ (Admin)  │
└──────────┘     └──────┬───────┘     └───────────┘     └─────┬────┘
                        │                                      │
                   ┌────▼────┐                           ┌─────▼─────┐
                   │REJECTED │                           │IN_PROGRESS│
                   │ (Admin) │                           │ (Lawyer)  │
                   └─────────┘                           └─────┬─────┘
                                                               │
                                              ┌────────────────┼────────────┐
                                              ▼                             ▼
                                       ┌────────────┐              ┌────────────┐
                                       │ AGGREGATED │              │  RESOLVED  │
                                       │  (Admin)   │              │  (Lawyer)  │
                                       └─────┬──────┘              └─────┬──────┘
                                             │                           │
                                             ▼                           ▼
                                       ┌──────────┐              ┌──────────┐
                                       │  FILED   │              │  CLOSED  │
                                       │ (Lawyer) │              │  (Admin) │
                                       └──────────┘              └──────────┘
```

### Status Transitions & Triggers

| From | To | Who | Trigger |
|------|----|-----|---------|
| submitted | under_review | System/Admin | Auto or manual pickup |
| under_review | validated | Admin | Case info is complete & valid |
| under_review | rejected | Admin | Invalid, duplicate, or spam |
| validated | assigned | Admin | Lawyer assigned to case |
| assigned | in_progress | Lawyer | Lawyer accepts and begins work |
| in_progress | resolved | Lawyer | Case work completed |
| in_progress | aggregated | Admin | Similar cases grouped |
| resolved | closed | Admin | Final review & closure |
| aggregated | filed | Lawyer | Batch case filed in court |

---

## 12. Project Folder Structure

```
QanoonBridge/
├── client/                          # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # Images, fonts, icons
│   │   ├── components/
│   │   │   ├── common/              # Button, Modal, Table, Card, Spinner, etc.
│   │   │   ├── layout/              # Sidebar, Navbar, Header, Footer
│   │   │   ├── forms/               # CaseForm, LoginForm, RegisterForm
│   │   │   └── maps/                # LawyerMap, CoverageMap, LocationPicker
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register, ForgotPassword
│   │   │   ├── citizen/             # Citizen dashboard pages
│   │   │   ├── lawyer/              # Lawyer dashboard pages
│   │   │   ├── admin/               # Admin dashboard pages
│   │   │   └── super-admin/         # Super Admin pages
│   │   ├── hooks/                   # useAuth, useCases, useTenant, useGeofencing, etc.
│   │   ├── context/                 # AuthContext, TenantContext, LocationContext
│   │   ├── services/                # API service functions (axios)
│   │   │   ├── authService.js       # Auth API calls
│   │   │   ├── caseService.js       # Case API calls
│   │   │   ├── userService.js       # User API calls
│   │   │   ├── lawyerService.js     # Lawyer API calls
│   │   │   └── geofencingService.js # Geofencing/location API calls
│   │   ├── utils/                   # Helpers, formatters, constants
│   │   │   ├── constants.js         # App-wide constants
│   │   │   ├── formatters.js        # Date, currency, text formatters
│   │   │   ├── validators.js        # Zod schemas for forms
│   │   │   └── locationUtils.js     # Haversine, geo helpers
│   │   ├── guards/                  # ProtectedRoute, RoleGuard
│   │   ├── styles/                  # Global CSS, theme variables
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Node.js Backend
│   ├── src/
│   │   ├── config/                  # DB config, env vars, constants
│   │   │   ├── db.js                # Knex connection setup
│   │   │   ├── env.js               # Environment variable loader
│   │   │   └── constants.js         # App-wide constants
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT verification
│   │   │   ├── tenantResolver.js    # Tenant context injection
│   │   │   ├── rbac.js              # Permission checking
│   │   │   ├── validate.js          # Request validation
│   │   │   └── errorHandler.js      # Global error handling
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── case.routes.js
│   │   │   ├── user.routes.js
│   │   │   ├── lawyer.routes.js
│   │   │   ├── geofencing.routes.js  # Geofencing & location routes
│   │   │   ├── aggregation.routes.js
│   │   │   ├── tenant.routes.js
│   │   │   └── analytics.routes.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── case.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── lawyer.controller.js
│   │   │   ├── geofencing.controller.js  # Proximity matching logic
│   │   │   ├── aggregation.controller.js
│   │   │   ├── tenant.controller.js
│   │   │   └── analytics.controller.js
│   │   ├── services/
│   │   │   ├── auth.service.js
│   │   │   ├── case.service.js
│   │   │   ├── geofencing.service.js     # Haversine, zone matching
│   │   │   ├── notification.service.js
│   │   │   └── email.service.js
│   │   ├── models/                  # Knex table references
│   │   ├── validators/              # Joi/Zod schemas per route
│   │   ├── utils/
│   │   │   ├── jwt.js               # Token generation/verification
│   │   │   ├── hash.js              # Password hashing
│   │   │   ├── email.js             # Email sender utility
│   │   │   └── geo.js               # Haversine distance calculator
│   │   └── app.js                   # Express app setup
│   ├── migrations/                  # Knex migration files (SQL schema)
│   ├── seeds/
│   │   ├── 01_roles_permissions.js  # Default roles & permissions
│   │   ├── 02_super_admin.js        # Default super admin user
│   │   ├── 03_default_tenant.js     # Default tenant
│   │   └── 04_geographic_zones.js   # Pakistan cities/districts seed data
│   ├── .env
│   ├── knexfile.js
│   └── package.json
│
├── database/
│   ├── schema.sql                   # Full SQL schema reference
│   └── geo_seed.sql                 # Pakistan geographic zones seed SQL
│
├── docs/
│   ├── ROADMAP.md                   # This file
│   ├── API.md                       # Detailed API docs (future)
│   └── DEPLOYMENT.md                # Deployment guide (future)
│
├── README.md                        # Project overview
├── .gitignore
└── package.json                     # Root workspace (optional monorepo)
```

---

## 13. Phased Implementation Plan

### Phase 1: Foundation (Week 1–2)

| # | Task | Details |
|---|------|---------|
| 1.1 | Project scaffolding | Init React (Vite) + Node.js (Express) projects |
| 1.2 | Database setup | Install PostgreSQL, create DB, run schema |
| 1.3 | SQL migrations | Create all tables using Knex migrations (incl. geofencing tables) |
| 1.4 | Seed data | Default roles, permissions, 1 tenant, 1 super admin, geographic zones |
| 1.5 | Environment config | `.env` files for both client & server |
| 1.6 | Git setup | Repository, `.gitignore`, initial commit |

### Phase 2: Auth & RBAC (Week 2–3)

| # | Task | Details |
|---|------|---------|
| 2.1 | Auth routes | Register, Login, Refresh Token, Forgot Password |
| 2.2 | JWT middleware | Token generation, verification, refresh logic |
| 2.3 | Tenant resolver | Middleware to extract & inject tenant context |
| 2.4 | RBAC middleware | Permission-based route guarding |
| 2.5 | Frontend auth pages | Login, Register (citizen/lawyer), Forgot Password |
| 2.6 | Auth context | React context for auth state, token management |
| 2.7 | Protected routes | Role-based route guards on frontend |

### Phase 3: Citizen Module (Week 3–4)

| # | Task | Details |
|---|------|---------|
| 3.1 | Citizen dashboard | Overview cards (total cases, statuses) |
| 3.2 | Case submission form | Multi-step form with category + **location selection** |
| 3.3 | Case listing | Citizen's own cases with filters & search |
| 3.4 | Case detail page | Timeline view, status tracker, comments |
| 3.5 | Document upload | File upload for case evidence/documents |
| 3.6 | Notifications | In-app notification list |
| 3.7 | **Nearby lawyers view** | **Map/list of suggested lawyers near user's area** |

### Phase 4: Lawyer Module (Week 4–5)

| # | Task | Details |
|---|------|---------|
| 4.1 | Lawyer dashboard | Stats, assigned cases, pending actions |
| 4.2 | Available cases | Browse & filter validated cases **in service area** |
| 4.3 | Case management | Accept case, update status, add comments |
| 4.4 | Lawyer profile | Extended profile with verification + **service area setup** |
| 4.5 | Case progress updates | Status transitions with notes |
| 4.6 | **Service area management** | **Register/edit cities and districts lawyer covers** |

### Phase 5: Admin Module (Week 5–6)

| # | Task | Details |
|---|------|---------|
| 5.1 | Admin dashboard | Tenant-level analytics (charts, stats) |
| 5.2 | User management | List, search, activate/deactivate, role change |
| 5.3 | Lawyer verification | Review queue, approve/reject with notes |
| 5.4 | Case oversight | All cases table with bulk actions |
| 5.5 | Case aggregation | Group similar cases **by area**, assign lead lawyer |
| 5.6 | **Geofencing admin** | **Assign lawyers by proximity, view coverage map** |
| 5.7 | Audit logs | Searchable audit trail viewer |
| 5.8 | Tenant settings | Configurable tenant preferences |

### Phase 6: Super Admin Module (Week 6–7)

| # | Task | Details |
|---|------|---------|
| 6.1 | Super Admin dashboard | Platform-wide metrics |
| 6.2 | Tenant management | Create, edit, suspend tenants |
| 6.3 | Global user view | Cross-tenant user search |
| 6.4 | Plan management | Configure tenant plans |
| 6.5 | Platform settings | Global configuration |

### Phase 7: Polish & QA (Week 7–8)

| # | Task | Details |
|---|------|---------|
| 7.1 | UI/UX polish | Animations, responsive design, dark mode |
| 7.2 | Error handling | Global error boundaries, toast notifications |
| 7.3 | Input validation | Both frontend (Zod) and backend (Joi) |
| 7.4 | Performance | Query optimization, pagination, lazy loading |
| 7.5 | Security audit | XSS, SQL injection, CSRF, rate limiting |
| 7.6 | Testing | Unit tests, integration tests, E2E tests |
| 7.7 | Documentation | API docs, user guide, deployment guide |

---

## 14. Testing Strategy

| Level | Tool | Coverage |
|-------|------|----------|
| **Unit Tests** (Backend) | Jest | Controllers, services, validators, utils |
| **Unit Tests** (Frontend) | Vitest + React Testing Library | Components, hooks, utils |
| **Integration Tests** | Supertest | API endpoints with test database |
| **E2E Tests** | Cypress / Playwright | Critical user flows per role |
| **Security Tests** | OWASP ZAP (manual) | Vulnerability scanning |

### Key Test Scenarios

- [ ] Citizen can register, submit case, and track status
- [ ] Lawyer can register, get verified, and manage assigned cases
- [ ] Admin can verify lawyers, manage cases, and aggregate
- [ ] Super Admin can create and manage tenants
- [ ] Tenant isolation: User in Tenant A cannot see Tenant B data
- [ ] RBAC: Citizen cannot access admin routes
- [ ] Expired JWT returns 401, invalid role returns 403
- [ ] **Geofencing: Citizen sees only nearby lawyers based on city/district**
- [ ] **Geofencing: Lawyer sees cases only in their service area**
- [ ] **Geofencing: Proximity ranking works correctly (same city > district > province)**

---

## 15. Deployment Strategy

### Environment Setup

| Environment | Purpose | Database |
|-------------|---------|----------|
| `development` | Local dev | Local PostgreSQL |
| `staging` | Pre-production testing | Staging DB |
| `production` | Live platform | Production DB (managed) |

### Deployment Options

| Option | Frontend | Backend | Database |
|--------|----------|---------|----------|
| **VPS** | Nginx static files | PM2 + Node.js | PostgreSQL on VPS |
| **Cloud** | Vercel / Netlify | Railway / Render | Supabase / RDS |
| **Docker** | Docker container | Docker container | Docker container |

### CI/CD Pipeline (GitHub Actions)

```
Push to main → Lint → Test → Build → Deploy (staging)
Tag release  → Lint → Test → Build → Deploy (production)
```

---

## 16. Security Checklist

- [ ] Passwords hashed with bcrypt (salt rounds: 12)
- [ ] JWT stored in httpOnly cookies (not localStorage)
- [ ] Refresh token rotation on each use
- [ ] Input validation on every endpoint (Joi/Zod)
- [ ] Parameterized SQL queries (Knex prevents SQL injection)
- [ ] Helmet.js for security headers
- [ ] CORS configured for specific origins only
- [ ] Rate limiting on auth endpoints (max 5 attempts/min)
- [ ] File upload validation (type, size, sanitization)
- [ ] Tenant isolation verified in every query
- [ ] XSS protection via output encoding
- [ ] CSRF tokens for state-changing operations
- [ ] Audit logging on all sensitive actions
- [ ] Environment variables for all secrets (never committed)
- [ ] HTTPS enforced in production
- [ ] **User location data encrypted at rest**
- [ ] **Geofencing queries scoped by tenant_id**

---

## Summary — Implementation Priority

```
1. ██████████████████████████████ Foundation & DB Setup (incl. Geofencing tables)
2. ██████████████████████████     Auth & RBAC System
3. ████████████████████████       Citizen Module + Location Capture
4. ██████████████████████         Lawyer Module + Service Area Setup
5. ████████████████████           Admin Module + Geofencing Admin
6. ██████████████████             Super Admin Module
7. ████████████████               Polish, Testing & Deploy
```

> **Next Step:** Begin **Phase 1 — Foundation** by scaffolding the React + Node.js projects, setting up the PostgreSQL database schema (including geofencing tables), and seeding Pakistan's geographic zones data.

---

*Document maintained by the QanoonBridge development team. Updated: 2026-03-01*
