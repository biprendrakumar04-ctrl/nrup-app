# Live Jump Record Management System (LJRMS)

LJRMS is a full-stack, tactical drop zone management and parachute service logging application. It features a Next.js 15 client dashboard, an Express backend API with Socket.IO websocket telemetry, and a PostgreSQL database.

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Lucide Icons, Recharts.
- **Backend**: Node.js, Express, TypeScript, Socket.IO, JWT Auth, Bcrypt.
- **Database**: PostgreSQL with Prisma ORM.
- **Orchestration**: Docker & Docker Compose.

---

## 📂 Project Architecture

```text
nrup app/
├── backend/
│   ├── prisma/             # Schema definition & database seeding script
│   ├── src/
│   │   ├── controllers/    # API endpoints handlers (Auth, Records, Systems, etc.)
│   │   ├── middleware/     # JWT authentication & RBAC rule enforcements
│   │   ├── routes/         # Router maps
│   │   ├── sockets/        # Socket.IO live counter logic
│   │   └── index.ts        # Express main server entry point
│   ├── Dockerfile
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/            # App Router pages (Dashboard, Live, Systems, Audit, etc.)
│   │   ├── components/     # UI elements (Sidebar, Recharts wrappers)
│   │   ├── hooks/          # React Auth session provider hooks
│   │   └── lib/            # Axios API helper and Socket.IO connection
│   ├── Dockerfile
│   └── tsconfig.json
└── docker-compose.yml      # Multi-container service orchestrator
```

---

## 🚀 Deployment Instructions

### Method A: Docker Compose (Recommended)

To launch the database, API server, and Next.js client together in a unified network:

1. **Verify Ports**: Make sure ports `5432`, `5000`, and `3000` are free on your machine.
2. **Launch Services**:
   ```bash
   docker-compose up --build
   ```
3. **Database Seeding**: The backend automatically runs Prisma migrations and seeds the database with initial systems, profiles, and role accounts when boot starts.
4. **Access Workstation**: Open [http://localhost:3000](http://localhost:3000) on your browser.

---

### Method B: Manual Local Development

If running without Docker, follow these steps:

#### 1. Database Setup
- Install PostgreSQL on your host system.
- Create a database named `ljrms`.
- Set an environment variable in `backend/.env`:
  ```env
  DATABASE_URL="postgresql://<username>:<password>@localhost:5432/ljrms?schema=public"
  JWT_SECRET="LJRMS_SUPER_SECRET_KEY"
  PORT=5000
  ```

#### 2. Start Backend API Server
```bash
cd backend
npm install
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

#### 3. Start Frontend Workstation
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Operational Credentials for Role-Based Testing

Use these pre-seeded users to test the strict Role-Based Access Controls (RBAC) and drop zone workflows:

| Role Name | Credentials Email | Password | Allowed Capabilities |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@ljrms.gov` | `Admin@123` | Full control: CRUD users, system checks, audits, exports |
| **ORDO** | `ordo@ljrms.gov` | `Ordo@123` | Start live telemetry sessions, dispatch jumpers, commit jump logs |
| **AHAP** | `ahap@ljrms.gov` | `Ahap@123` | Update system safety statuses (Manual, Ripcord, AAD, Control) |
| **TEST_JUMPER** | `jumper1@ljrms.gov` | `Jumper@123` | View-only dashboard access, monitoring live drop telemetry boards |

---

## 📊 Drop Zone Telemetry Workflow

1. **Safety Clearance (AHAP)**: Log in as `ahap@ljrms.gov`. Inspect the 16 Jump Systems. If a system has components marked as `FAILED`, its status changes to `UNSERVICEABLE` and jumpers cannot be dropped with it.
2. **Operations Dispatch (ORDO)**: Log in as `ordo@ljrms.gov`. Navigate to **Live Jump Counter**. Start a new Operations Session.
3. **In the Air**: Select an available Jumper, a serviceable System, and a Profile. Click **Launch Jumper**. Jumper is added to the active board in `PRE_JUMP` state.
4. **Active drop**:
   - Change Jumper status to `AIR` (dispatched).
   - Change status to `LANDED` (canopy touchdown).
5. **Commit Record**: Once landed, click **Commit Jump Log**, select drop success metrics (Success/Incident/Abort), and click **Commit**. The log is saved to PostgreSQL, the active session counter increments, and the jumper is cleared from the live tracker.
6. **Reporting (ADMIN/ORDO)**: Navigate to **Jump Records**. Use the advanced filters to search logs. Click **Export PDF**, **Export Excel**, or **Export CSV** to download reports.
