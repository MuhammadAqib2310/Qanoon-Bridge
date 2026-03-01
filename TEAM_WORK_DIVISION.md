# QanoonBridge — Team Work Division

> **Project:** QanoonBridge – Multi-Tenant Legal-Tech Platform  
> **Date:** 2026-03-01  
> **Team Size:** 3 Members  
> **Total Duration:** 8 Weeks

---

## Team Overview

| Member | Role | Focus Area | Phases |
|--------|------|-----------|--------|
| **Member 1 (You)** | Full-Stack Lead / Backend | Foundation, Database, Auth, API, Backend Logic, Geofencing | Phase 1, 2 (core) |
| **Member 2** | Frontend Developer – Citizen & Lawyer | Citizen Dashboard, Lawyer Dashboard, Maps, Public Pages | Phase 3, 4 |
| **Member 3** | Frontend Developer – Admin & Super Admin | Admin Dashboard, Super Admin Dashboard, Analytics, Reports | Phase 5, 6 |

> **Phase 7 (Polish & QA):** All 3 members collaborate

---

## Dependency Flow

```
Member 1 (Foundation + Backend APIs)
    │
    ├── Provides: Auth APIs, Case APIs, User APIs, Geofencing APIs
    │              Database schema, JWT middleware, RBAC guard
    │              Base React project with routing & auth context
    │
    ├──────────────────────┬──────────────────────────┐
    ▼                      ▼                          ▼
Member 2                Member 3                 All Members
(Citizen + Lawyer UI)   (Admin + Super Admin UI)  (Phase 7: Polish)
```

> **Important:** Member 1 must complete Phase 1 & 2 first. Members 2 & 3 can start UI mockups/designs while waiting, then integrate once APIs are ready.

---

---

# 👤 MEMBER 1 — Foundation & Backend (YOU)

## Your Responsibilities

You are building the **entire backend + database + authentication system**. Everything Members 2 & 3 build will consume your APIs.

### Phase 1: Foundation (Week 1–2)

| # | Task | Status |
|---|------|--------|
| 1.1 | Scaffold React (Vite) + Node.js (Express) projects | ⬜ |
| 1.2 | Install & configure PostgreSQL database | ⬜ |
| 1.3 | Create all Knex migration files (all tables including geofencing) | ⬜ |
| 1.4 | Create seed data (roles, permissions, super admin, tenant, geographic zones) | ⬜ |
| 1.5 | Set up `.env` files for client & server | ⬜ |
| 1.6 | Git repository setup with `.gitignore` | ⬜ |

### Phase 2: Auth & RBAC (Week 2–3)

| # | Task | Status |
|---|------|--------|
| 2.1 | Auth routes: Register, Login, Refresh Token, Forgot Password | ⬜ |
| 2.2 | JWT middleware: token generation, verification, refresh | ⬜ |
| 2.3 | Tenant resolver middleware | ⬜ |
| 2.4 | RBAC middleware: permission-based route guarding | ⬜ |
| 2.5 | Build basic frontend auth pages (Login, Register) — for testing | ⬜ |
| 2.6 | React AuthContext with token management | ⬜ |
| 2.7 | Protected route components (role-based guards) | ⬜ |
| 2.8 | All Case CRUD API endpoints | ⬜ |
| 2.9 | All User management API endpoints | ⬜ |
| 2.10 | All Lawyer management API endpoints | ⬜ |
| 2.11 | Geofencing API endpoints (nearby lawyers, zone matching) | ⬜ |
| 2.12 | Aggregation API endpoints | ⬜ |
| 2.13 | Tenant management API endpoints (Super Admin) | ⬜ |
| 2.14 | Analytics API endpoints | ⬜ |
| 2.15 | Notification system backend | ⬜ |

### Your Deliverables to Team

Once you finish Phase 1 & 2, share with Members 2 & 3:

1. **Running backend server** on `http://localhost:5000`
2. **API documentation** — list of all endpoints with request/response examples
3. **Auth tokens** — explain how to pass JWT in headers
4. **Test accounts** — pre-created citizen, lawyer, admin users
5. **React base project** with routing structure and AuthContext already set up
6. **Shared components** — basic layout (Sidebar, Navbar), ProtectedRoute, RoleGuard

---

---

# 👤 MEMBER 2 — Citizen & Lawyer UI

## Your Focus

You are responsible for building the **Citizen Dashboard** and **Lawyer Dashboard** — the two user-facing role interfaces.

> **Prerequisite:** Member 1 must have completed Phase 1 & 2 (backend + auth). While waiting, you can design mockups and prepare component structures.

---

### Phase 3: Citizen Module (Week 3–4)

| # | Task | Details | API Endpoint |
|---|------|---------|-------------|
| 3.1 | **Citizen Dashboard Page** | Overview cards: total cases, active cases, resolved cases, pending cases. Use charts (Recharts) for case status breakdown | `GET /api/v1/cases/my` |
| 3.2 | **Case Submission Form** | Multi-step form: Step 1 (Category selection) → Step 2 (Case details: title, description) → Step 3 (Location: city, district, province dropdowns) → Step 4 (Document upload) → Step 5 (Review & Submit). Use React Hook Form + Zod validation | `POST /api/v1/cases` |
| 3.3 | **My Cases List Page** | Table/card list of citizen's own cases. Include: search bar, category filter, status filter, date sort. Each row shows: title, category, status badge, date, assigned lawyer | `GET /api/v1/cases/my` |
| 3.4 | **Case Detail Page** | Full case view with: case info panel, status timeline (visual tracker), comments thread, documents list, assigned lawyer info card | `GET /api/v1/cases/:id` |
| 3.5 | **Document Upload** | Drag-and-drop file upload area, preview uploaded files, delete option. Supported: PDF, JPG, PNG (max 5MB) | `POST /api/v1/cases/:id/documents` |
| 3.6 | **Notifications Page** | List of notifications with read/unread styling, click to navigate to related case | `GET /api/v1/notifications` |
| 3.7 | **Nearby Lawyers View** | Map view (Leaflet.js) showing lawyers on pins + list view below map. Filter by: specialization, city. Shows: lawyer name, specialization, rating, distance | `GET /api/v1/geofencing/nearby-lawyers` |
| 3.8 | **Citizen Profile Page** | Edit profile form: name, phone, CNIC, avatar upload, change password section | `GET /api/v1/auth/me`, `PATCH /api/v1/users/:id` |

### Phase 4: Lawyer Module (Week 4–5)

| # | Task | Details | API Endpoint |
|---|------|---------|-------------|
| 4.1 | **Lawyer Dashboard Page** | Stats cards: assigned cases, completed cases, pending cases, rating. Chart: monthly case trends. Recent activity list | `GET /api/v1/analytics/dashboard` |
| 4.2 | **Available Cases Page** | Browse validated cases in lawyer's service area. Card/table view with: category, city, priority badge, date. "Accept Case" button on each card | `GET /api/v1/cases?status=validated` |
| 4.3 | **Case Management Page** | For accepted cases: view details, update status (dropdown), add progress notes/comments, upload documents | `PATCH /api/v1/cases/:id/status` |
| 4.4 | **Lawyer Profile Page** | Extended profile: bio, specialization, bar license, experience years, verification status badge. Not editable if "pending verification" | `GET /api/v1/auth/me` |
| 4.5 | **Service Area Setup** | Form to manage service areas: primary city + additional cities. Map visualization of coverage area. Add/remove city tags | `POST /api/v1/lawyers/:id/service-areas` |
| 4.6 | **Case History Page** | Past cases: completed/closed cases table with detailed view. Export option (optional) | `GET /api/v1/lawyers/:id/cases` |

---

### UI/UX Guidelines for Member 2

1. **Design Consistency:** Use the shared component library (Shadcn/ui or Ant Design) that Member 1 sets up
2. **Color Scheme:**
   - Citizen Dashboard: Blue-toned theme (trust, security)
   - Lawyer Dashboard: Dark green/teal theme (professionalism)
3. **Responsive Design:** All pages must work on desktop (1200px+) and tablet (768px+)
4. **Loading States:** Add skeleton loaders for all data-fetching components
5. **Empty States:** Design "No cases yet" / "No notifications" empty state screens
6. **Error States:** Handle API errors gracefully with toast notifications
7. **Form Validation:** Use Zod schemas matching backend validation rules
8. **Map Component:** Use Leaflet.js (free, no API key needed) for lawyer location maps
9. **Animations:** Add subtle transitions on page loads and card hover effects
10. **Accessibility:** All form inputs must have labels, proper focus styles, ARIA attributes

### Component Checklist for Member 2

```
src/pages/citizen/
  ├── CitizenDashboard.jsx         → Overview with stats cards + charts
  ├── CaseSubmission.jsx           → Multi-step case form
  ├── MyCases.jsx                  → Cases list with filters
  ├── CaseDetail.jsx               → Single case view + timeline
  ├── NearbyLawyers.jsx            → Map + list of nearby lawyers
  ├── Notifications.jsx            → Notification list
  └── CitizenProfile.jsx           → Profile edit form

src/pages/lawyer/
  ├── LawyerDashboard.jsx          → Stats + recent activity
  ├── AvailableCases.jsx           → Browse cases in service area
  ├── CaseManagement.jsx           → Manage accepted case
  ├── ServiceAreaSetup.jsx         → Manage service zones
  ├── LawyerProfile.jsx            → Extended profile page
  └── CaseHistory.jsx              → Past cases archive

src/components/maps/
  ├── LawyerMap.jsx                → Map showing lawyer locations
  ├── LocationPicker.jsx           → City/district selector with map
  └── CoverageMap.jsx              → Service area visualization
```

---

---

# 👤 MEMBER 3 — Admin & Super Admin UI

## Your Focus

You are responsible for building the **Admin Dashboard** and **Super Admin Dashboard** — the management/oversight interfaces.

> **Prerequisite:** Member 1 must have completed Phase 1 & 2 (backend + auth). While waiting, you can design mockups and prepare component structures.

---

### Phase 5: Admin Module (Week 5–6)

| # | Task | Details | API Endpoint |
|---|------|---------|-------------|
| 5.1 | **Admin Dashboard Page** | Analytics overview: total users, total cases, cases by status (pie chart), cases by category (bar chart), recent activity timeline, lawyer verification pending count | `GET /api/v1/analytics/dashboard` |
| 5.2 | **User Management Page** | Data table with: search, role filter, status filter, pagination. Columns: name, email, role, status, joined date. Actions: activate/deactivate, change role | `GET /api/v1/users`, `PATCH /api/v1/users/:id/status` |
| 5.3 | **User Detail Page** | Full user profile view: personal info, case history, activity log, role & status management | `GET /api/v1/users/:id` |
| 5.4 | **Lawyer Verification Queue** | Table of pending lawyers with: name, bar license, specialization, submitted date. "View Details" → modal/page with full profile. "Approve" / "Reject" buttons with notes | `GET /api/v1/lawyers/pending`, `PATCH /api/v1/lawyers/:id/verify` |
| 5.5 | **All Cases Management** | Full cases table: search, category filter, status filter, city filter, date range. Bulk actions: assign lawyer, change status, aggregate. Click row → case detail | `GET /api/v1/cases` |
| 5.6 | **Case Aggregation Page** | Create aggregation groups by selecting similar cases. Group form: title, category, description, select cases (checkboxes), assign lead lawyer. View existing groups | `POST /api/v1/aggregations`, `PATCH /api/v1/aggregations/:id/cases` |
| 5.7 | **Geofencing Admin Panel** | Lawyer coverage heatmap (map showing lawyer density per city). Assign lawyer by proximity — when assigning a case, show ranked list of nearby lawyers. Coverage gap alerts | `GET /api/v1/geofencing/coverage`, `GET /api/v1/geofencing/suggest/:caseId` |
| 5.8 | **Audit Logs Page** | Searchable table: action type filter, user filter, date range, resource type filter. Each entry shows: who, what, when, old/new values (expandable) | `GET /api/v1/audit-logs` |
| 5.9 | **Tenant Settings Page** | Settings form: tenant name, domain, plan display, tenant-specific config. Save button with confirmation | `PATCH /api/v1/tenants/:id` |
| 5.10 | **Reports Page** | Generate reports: cases by month/quarter, resolution time, lawyer performance, category trends. Chart visualizations (Recharts) with export to CSV option | `GET /api/v1/analytics/cases` |

### Phase 6: Super Admin Module (Week 6–7)

| # | Task | Details | API Endpoint |
|---|------|---------|-------------|
| 6.1 | **Platform Dashboard** | Platform-wide metrics: total tenants, total users across all tenants, total cases, system health indicators. Charts: tenant growth, case volume trends | `GET /api/v1/analytics/platform` |
| 6.2 | **Tenant Management Page** | CRUD table for tenants: name, slug, plan, status, user count, created date. Create tenant modal/form. Edit tenant → detail page. Suspend/activate toggle | `GET /api/v1/tenants`, `POST /api/v1/tenants` |
| 6.3 | **Tenant Detail Page** | Full tenant overview: info, plan details, user stats, case stats, recent activity. Edit form, status management, danger zone (delete) | `GET /api/v1/tenants/:id` |
| 6.4 | **Global User View** | Cross-tenant user search/table. Shows tenant column. Filters: tenant, role, status | `GET /api/v1/users?global=true` |
| 6.5 | **Plan Management** | View/edit tenant plans: free, basic, premium. Define limits per plan (max users, max cases). Plan comparison table | `GET /api/v1/plans` |
| 6.6 | **Platform Settings** | Global configuration: default tenant settings, email templates, system notifications, maintenance mode toggle | Platform config API |

---

### UI/UX Guidelines for Member 3

1. **Design Consistency:** Use the shared component library (Shadcn/ui or Ant Design) that Member 1 sets up
2. **Color Scheme:**
   - Admin Dashboard: Deep indigo/purple theme (authority, management)
   - Super Admin Dashboard: Dark theme with golden accents (platform control)
3. **Data Tables:** Use a powerful table component with: sorting, filtering, pagination, row selection, bulk actions
4. **Charts & Analytics:** Use Recharts library — pie charts, bar charts, line charts, area charts
5. **Responsive Design:** Admin pages focus on desktop (1200px+), but should not break on tablet
6. **Loading States:** Skeleton loaders for tables and charts
7. **Confirmation Modals:** All destructive actions (delete, suspend, reject) must show confirmation dialog
8. **Toast Notifications:** Success/error feedback on all actions
9. **Search & Filters:** Every list page must have instant search + relevant filters
10. **Export:** Tables should support CSV export (optional but recommended)

### Component Checklist for Member 3

```
src/pages/admin/
  ├── AdminDashboard.jsx           → Analytics overview + charts
  ├── UserManagement.jsx           → Users table with actions
  ├── UserDetail.jsx               → Single user view
  ├── LawyerVerification.jsx       → Pending lawyers queue
  ├── CaseManagement.jsx           → All cases table + bulk actions
  ├── CaseAggregation.jsx          → Group similar cases
  ├── GeofencingAdmin.jsx          → Coverage map + proximity assign
  ├── AuditLogs.jsx                → Audit trail viewer
  ├── TenantSettings.jsx           → Tenant config form
  └── Reports.jsx                  → Analytics reports + charts

src/pages/super-admin/
  ├── PlatformDashboard.jsx        → Platform-wide metrics
  ├── TenantManagement.jsx         → Tenant CRUD table
  ├── TenantDetail.jsx             → Single tenant overview
  ├── GlobalUsers.jsx              → Cross-tenant user search
  ├── PlanManagement.jsx           → Plan configuration
  └── PlatformSettings.jsx         → Global settings

src/components/common/
  ├── DataTable.jsx                → Reusable sortable/filterable table
  ├── StatsCard.jsx                → Dashboard stat card
  ├── ChartCard.jsx                → Wrapper for Recharts
  ├── ConfirmModal.jsx             → Confirmation dialog
  ├── StatusBadge.jsx              → Color-coded status badges
  └── FilterBar.jsx                → Reusable filter/search bar
```

---

---

# 🤝 Phase 7: All Members — Polish & QA (Week 7–8)

All 3 members collaborate on final polish:

| # | Task | Owner | Details |
|---|------|-------|---------|
| 7.1 | UI/UX Polish | Member 2 + 3 | Animations, transitions, responsive fine-tuning, dark mode |
| 7.2 | Error Handling | All | Global error boundaries, toast messages, 404 pages |
| 7.3 | Input Validation | Member 1 | Ensure all Zod (frontend) + Joi (backend) validations are complete |
| 7.4 | Performance | Member 1 | Query optimization, pagination, lazy loading |
| 7.5 | Security Audit | Member 1 | XSS, SQL injection, CSRF, rate limiting verification |
| 7.6 | Integration Testing | All | End-to-end testing of all flows per role |
| 7.7 | Documentation | All | API docs, user guide, README updates |
| 7.8 | Cross-browser Testing | Member 2 + 3 | Chrome, Firefox, Edge compatibility |
| 7.9 | Bug Fixes | All | Fix all reported issues from testing |

---

## Communication & Collaboration

- **Git Branching:**
  - `main` — stable, deployable code
  - `dev` — integration branch (merge before main)
  - `feature/member1-foundation` — Member 1's work
  - `feature/member2-citizen-lawyer` — Member 2's work
  - `feature/member3-admin-superadmin` — Member 3's work

- **Daily Check-in:** Share what you completed, what you're working on, any blockers

- **API Contract:** Member 1 provides API documentation. Members 2 & 3 follow the endpoints exactly. If any API changes are needed, discuss with Member 1 first.

---

## Timeline Summary

```
Week 1-2: ████████████ Member 1: Foundation + DB + Auth
Week 2-3: ████████████ Member 1: All Backend APIs + RBAC
          ░░░░░░░░░░░░ Members 2 & 3: Design mockups, prepare components
Week 3-4: ████████████ Member 2: Citizen Dashboard (uses APIs)
Week 4-5: ████████████ Member 2: Lawyer Dashboard (uses APIs)
Week 5-6: ████████████ Member 3: Admin Dashboard (uses APIs)
Week 6-7: ████████████ Member 3: Super Admin Dashboard (uses APIs)
Week 7-8: ████████████ ALL MEMBERS: Polish, Testing, QA, Deployment
```

---

*Document prepared for QanoonBridge development team — 2026-03-01*
