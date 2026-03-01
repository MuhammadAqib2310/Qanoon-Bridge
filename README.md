# QanoonBridge

> **A Digital Legal Access & Case Aggregation Platform for Pakistan**

---

## 1. Project Title

**QanoonBridge** – Bridging Citizens and the Legal System through Technology

---

## 2. Problem Statement

Pakistan's legal system does not suffer from a lack of laws, but from a **lack of accessible, affordable, and structured legal access** for common citizens.

### Key Problems Observed

- Citizens do not know where or how to report legal issues
- Legal help is fragmented across Facebook groups, NGOs, and individual lawyers
- Junior lawyers struggle to find real cases for early career growth
- Similar cases are filed individually, creating overload on courts
- No centralized system exists for case categorization, tracking, or aggregation
- **No location-aware system** exists to connect citizens with nearby legal professionals

This gap results in delayed justice, exploitation, and loss of trust in the legal process.

---

## 3. Proposed Solution

QanoonBridge is a **legal-tech platform** that acts as a pre-court digital bridge between citizens and the legal system.

The platform does not replace courts or lawyers. Instead, it **structures the process before cases reach courts** and uses **geofencing technology** to connect users with lawyers in their nearby areas.

### Key Innovation: Geofencing-Based Lawyer Matching

QanoonBridge uses a **geofencing-powered proximity system** to:

- **Auto-detect user location** (city, district, province) during case submission
- **Suggest nearby lawyers** who operate in the same geographic zone
- **Priority matching** — lawyers closest to the user's area are shown first
- **Zone-based filtering** — users see only lawyers registered in their legal jurisdiction
- **Coverage map** — visual representation of lawyer availability across Pakistan

---

## 4. How QanoonBridge Works (System Flow)

### Step 1: User / Victim Registration
- Users submit their legal issue via a structured form
- Issues are categorized (fraud, cybercrime, harassment, labour, family, etc.)
- **User's location (city, district, coordinates) is captured**

### Step 2: Case Categorization & Validation
- System validates and groups similar cases
- Duplicate or incomplete cases are filtered

### Step 3: Geofencing & Location-Based Matching
- **System identifies user's geographic zone** (city + district)
- **Nearby lawyers are fetched** based on their registered service areas
- **Distance-based ranking** ensures closest available lawyers are prioritized
- Cases are tagged with geographic metadata for court jurisdiction alignment

### Step 4: Lawyer Pool (Verified)
- Junior and early-career lawyers register and get verified
- **Lawyers define their service areas** (cities, districts they cover)
- Lawyers choose cases based on category, interest, **and proximity**

### Step 5: Case Aggregation
- Similar cases **in the same geographic area** are pooled together
- Enables collective representation or batch filing

### Step 6: Pre-Court Preparation
- Documentation, summaries, and case readiness
- Only prepared cases move forward

### Step 7: Court / Legal Action
- Legal authority remains with licensed lawyers
- Platform acts as an enabler, not a judge

---

## 5. Key Stakeholders

### Citizens / Victims
- Easy access to legal guidance
- Reduced cost and confusion
- Transparent case tracking
- **Lawyers suggested from their own area / nearby areas**

### Junior Lawyers
- Real-world case exposure
- Portfolio and reputation building
- Structured career entry
- **Cases from their geographic zone — no travel burden**

### Legal System
- Reduced burden on courts
- Better-prepared cases
- Faster resolution cycles
- **Geographically organized case filing**

---

## 6. Uniqueness & Innovation

| Existing Legal Services | QanoonBridge |
|------------------------|-------------|
| Individual case handling | Case aggregation |
| Manual, offline processes | Digital workflows |
| No case analytics | Data-driven insights |
| Limited junior lawyer access | Structured lawyer onboarding |
| Fragmented platforms | Centralized system |
| No location awareness | **Geofencing-based lawyer matching** |
| Random lawyer assignment | **Proximity-based smart suggestions** |

---

## 7. Scope in Pakistan

Existing efforts in Pakistan include:
- Individual law firm websites
- NGO helplines
- Social media groups
- Government portals

However, **no unified digital platform** exists that:
- Aggregates similar legal cases
- Connects verified junior lawyers with real clients
- Uses data to identify legal trends
- **Matches citizens with nearby lawyers using geofencing**

This makes QanoonBridge a **first-of-its-kind** academic prototype in the Pakistani context.

---

## 8. Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React.js (Vite) | Single-page application UI |
| **Backend** | Node.js + Express.js | REST API server |
| **Database** | PostgreSQL (SQL) | Relational data storage |
| **ORM / Query Builder** | Knex.js | SQL migrations & queries |
| **Authentication** | JWT + bcrypt | Role-based access (Citizen, Lawyer, Admin, Super Admin) |
| **Geofencing** | PostGIS + Haversine formula | Location-based lawyer matching |
| **Maps** | Leaflet.js / Google Maps API | Location visualization |
| **Security** | Helmet, CORS, Rate Limiting | Input validation, data encryption |
| **State Management** | React Context / Zustand | Frontend state management |
| **UI Components** | Shadcn/ui or Ant Design | Pre-built component library |

---

## 9. Multi-Tenant Architecture

QanoonBridge supports **multi-tenant architecture** where each organization (law firm, NGO, legal aid body) operates in an isolated tenant:

- **Shared database** with `tenant_id` column isolation
- **Role-based dashboards**: Citizen, Lawyer, Admin, Super Admin
- **Tenant-scoped data**: Users in Tenant A cannot see Tenant B data
- **Configurable settings** per tenant

---

## 10. Geofencing System Details

### How Geofencing Works in QanoonBridge

```
User submits case → Location captured (city, district, coordinates)
                  → System queries lawyers within geographic radius
                  → Results ranked by: distance → specialization → rating
                  → Top matching lawyers suggested to Admin for assignment
                  → Citizen can also see nearby lawyers on a map
```

### Geographic Zones (Pakistan)

| Level | Examples | Purpose |
|-------|---------|---------|
| Province | Punjab, Sindh, KPK, Balochistan | Broad jurisdiction |
| Division | Lahore, Rawalpindi, Faisalabad | Regional grouping |
| District | Lahore, Kasur, Sheikhupura | Primary matching zone |
| City/Town | Specific city/town | Precise proximity matching |

### Lawyer Service Area Registration

Lawyers register the areas they can serve:
- Primary city (mandatory)
- Additional cities they are willing to travel to (optional)
- Maximum distance radius they are willing to cover (optional)

---

## 11. Role & Contribution (Student Perspective)

The student will be responsible for:
- System architecture and database design
- Case workflow logic
- User & lawyer role management
- **Geofencing and location-based matching logic**
- Security and verification flows
- Data modeling and analytics
- Multi-tenant isolation implementation

This ensures the project demonstrates **engineering depth**, not just UI design.

---

## 12. Ethical & Legal Considerations

- Platform does not provide legal judgments
- Lawyers retain full legal responsibility
- User consent and data protection ensured
- Advisory and facilitation role only
- **User location data is stored securely and used only for matching purposes**

---

## 13. Future Enhancements

- AI-based case categorization
- Legal trend analytics for policymakers
- NGO and government integrations
- Mobile application version
- **Real-time location tracking for lawyer availability**
- **Heat map of legal issues across Pakistan**
- **Automated jurisdiction detection based on case type + location**

---

## 14. Conclusion

QanoonBridge is a **scalable, Pakistan-focused legal-tech solution** designed to improve access to justice while empowering junior legal professionals.

As a Final Year Project, it combines:
- **Real-world relevance**
- **System-level engineering** (multi-tenant, RBAC, geofencing)
- **Social impact**

The project is suitable for academic approval and future expansion.

---

*Document maintained by the QanoonBridge development team.*
