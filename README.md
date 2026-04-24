# QanoonBridge — Pakistan Legal Management Platform

A full-stack multi-tenant legal case management system with geofencing-based lawyer matching.

## 🚀 Quick Start

### 1. Run Database Migrations

1. Open: https://supabase.com/dashboard/project/tccblikqwjptonszfdkb/sql/new
2. Copy **all contents** of `server/supabase_migration.sql`
3. Paste and click **"Run"**
4. Wait for success ✅

### 2. Install & Run

```bash
# Backend
cd server
npm install
npm run dev

# Frontend (new terminal)
cd client
npm install
npm run dev
```

### 3. Login

- URL: http://localhost:3000
- Email: `admin@qanoonbridge.com`
- Password: `Admin@123456`

---

## 📁 Project Structure

```
├── server/                    # Express.js backend
│   ├── .env                   # ✅ Supabase credentials configured
│   ├── supabase_migration.sql # ✅ Run this in Supabase SQL Editor
│   └── src/
│       ├── routes/            # ✅ All API routes implemented
│       ├── services/          # ✅ Auth service
│       └── middleware/        # ✅ Auth, tenant, error handling
│
├── client/                    # Next.js 16 frontend
│   ├── .env.local             # ✅ API URL configured
│   └── src/
│       ├── app/               # ✅ All pages complete
│       ├── components/        # ✅ UI components
│       ├── context/           # ✅ Auth context
│       └── services/          # ✅ API client
│
└── SETUP_GUIDE.md             # 📖 Detailed setup instructions
```

---

## ✅ What's Implemented

### Backend (100%)
- ✅ Authentication (register, login, JWT, refresh)
- ✅ Cases (CRUD, assign, comments)
- ✅ Users (list, update, roles)
- ✅ Lawyers (verify, profile, service areas)
- ✅ Geofencing (nearby lawyers with Haversine)
- ✅ Analytics (dashboard stats, breakdowns)
- ✅ Aggregations & Tenants

### Frontend (100%)
- ✅ Landing page
- ✅ Login & Registration
- ✅ Citizen Dashboard (cases, find lawyers, profile)
- ✅ Lawyer Dashboard (cases, coverage, profile)
- ✅ Admin Dashboard (verify, analytics, users)
- ✅ Super Admin Dashboard (regions, tenants, audit)

---

## 🔐 Default Login

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@qanoonbridge.com | Admin@123456 |

---

## 📚 Documentation

See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for:
- Detailed setup instructions
- API endpoints documentation
- Troubleshooting guide
- Environment variables reference

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express, Knex.js, PostgreSQL (Supabase)
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS v4
- **Auth:** JWT with refresh tokens
- **Database:** PostgreSQL with multi-tenant architecture

---

## 📞 Support

If you encounter issues:
1. Check `SETUP_GUIDE.md`
2. Verify `.env` files are correct
3. Ensure migrations ran successfully
4. Check both servers are running (5000 & 3000)

---

**🎉 Ready to run! Follow the Quick Start above.**
