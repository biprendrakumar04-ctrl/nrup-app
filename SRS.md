# Software Requirements Specification (SRS)
## Live Jump Record Management System (LJRMS)

---

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for the Live Jump Record Management System (LJRMS), a professional-grade web application designed to track and monitor test parachuting operations, manage parachute equipment serviceability, profile tactical jump patterns, log performance records, and provide a real-time tracking interface for active operations.

### 1.2 Scope
LJRMS is a full-stack, real-time application. It manages 16 designated tactical jump systems, logs jumps, maintains audit records for regulatory compliance, and exposes a Live Jump Counter board powered by WebSockets to broadcast immediate updates of active jumpers and jump counts to operations personnel.

### 1.3 Intended Audience
This document is designed for the developers, testers, administrators, and stakeholders of LJRMS to align on the project scope and specification.

---

## 2. Roles & Permissions

LJRMS implements a strict Role-Based Access Control (RBAC) model. The defined roles and their operational scopes are:

| Role | Operational Scope & Permissions |
| :--- | :--- |
| **Admin** | Full system configuration, user registration, role assignments, system-wide settings modifications, and viewing of administrative audit logs. |
| **ORDO** | *Officer Running Drop Zone / Operational Officer*: Begins, modifies, and terminates live jump sessions; updates active jump counts; records jump entries; manages jump profiles. |
| **AHAP** | *Authorized Harness/Parachute Personnel / Rigger*: Inspects the 16 tactical jump systems. Updates safety metrics (Manual, Ripcord, Control, AAD) and marks systems as serviceable or unserviceable. |
| **Test Jumper** | Views personal statistics, profiles assigned to them, historical records of their own jumps, and views the live dashboard counter. |

---

## 3. Functional Requirements

### 3.1 Authentication & Profile
- **Auth-1 (Secure Login)**: Users must log in via email and password. Upon validation, the system returns a JWT (JSON Web Token) which must be stored securely (HTTPOnly cookies or client-side secure storage).
- **Auth-2 (Session Protection)**: Non-authenticated users are automatically redirected to the login page.
- **Auth-3 (Session Info)**: Users can view their active role, profile picture/avatar, and core statistics.

### 3.2 User Management (Admin Only)
- **User-1 (CRUD Operations)**: Administrators can view, create, edit, and deactivate accounts.
- **User-2 (Role Assignment)**: Admins can assign roles (`ADMIN`, `ORDO`, `AHAP`, `TEST_JUMPER`) to users.

### 3.3 Jump Systems Management
- **Sys-1 (The 16 Systems)**: The system restricts base jump assets to a total of 16 tactical systems. Each system has a unique serial number.
- **Sys-2 (Inspection Checklist)**: Each system tracks safety status across four sub-components:
  - **Manual**: Status (OK, SERVICE, FAILED)
  - **Ripcord**: Status (OK, SERVICE, FAILED)
  - **Control (Con)**: Status (OK, SERVICE, FAILED)
  - **AAD (Automatic Activation Device)**: Status (OK, SERVICE, FAILED)
- **Sys-3 (Serviceability Flag)**: If any component is marked `FAILED` or `SERVICE`, the overall status changes to `UNSERVICEABLE`. Only when all 4 are `OK` is it marked `SERVICEABLE`.
- **Sys-4 (Inspection History)**: Logs the timestamp and inspector (AHAP) for every inspection change.

### 3.4 Jump Profiles
- **Prof-1 (Tactical Parameters)**: Profiles encapsulate jump configurations, including:
  - **Exit Altitude (Altitude Exit)**: In feet (e.g., 12,500 ft).
  - **Opening Altitude (Opening Alt)**: In feet (e.g., 3,500 ft).
  - **Aircraft Speed (Speed A/c)**: In knots/mph (e.g., 130 knots).
  - **Day/Night**: DAY or NIGHT mode.
  - **Oxygen Jump (O2)**: Yes/No.
  - **Load Jump**: Yes/No.
- **Prof-2 (Deployment Modes)**: Supports 5 specific modes:
  1. Ripcord Main
  2. BOC (Bottom of Container)
  3. DOBSL (Double Bag Static Line)
  4. Drogue Fall (BOC)
  5. Drogue Fall (SL - Static Line)

### 3.5 Live Jump Counter & Session Controller (Real-time)
- **Live-1 (Session Control)**: ORDOs can start a "Live Session" which opens the WebSocket listener.
- **Live-2 (Real-time Broadcast)**: Active jumps, jumpers, and session jump counts are pushed in real time via Socket.IO to all connected dashboards.
- **Live-3 (Live State Tracking)**: Jumpers can be transitioned through active states: *Pre-jump -> In Flight -> Freefall/Under Canopy -> Landed*.
- **Live-4 (LED Live Counter)**: A glowing, digital-style counter display showing cumulative counts.

### 3.6 Jump Record Logger
- **Rec-1 (Record Fields)**: Logs jumper, system ID, profile ID, supervising ORDO, final state (Success, Incident, Aborted), and operational notes.
- **Rec-2 (History List)**: Paginated table with search & column filters.

### 3.7 Search Center & Reporting
- **Search-1 (Global Search)**: Single input search querying across users, system serials, profiles, and jump logs.
- **Report-1 (Multi-Format Export)**: Exports filtered jump logs to:
  - **PDF**: Print-friendly tabular layout with organization headers.
  - **Excel**: XLSX spreadsheet with column filters enabled.
  - **CSV**: Text CSV download.

### 3.8 Audit Logging
- **Audit-1 (Automatic Logs)**: Every state mutation (auth, inspections, system changes, profile creations, session triggers) is logged.
- **Audit-2 (Read-Only)**: Audit logs are read-only and searchable by Admin users.

---

## 4. Non-Functional Requirements

### 4.1 Performance & Scalability
- Real-time updates must have sub-second latency (<200ms) on a stable network connection.
- Database queries should execute within <100ms.

### 4.2 Security
- JWT authentication with an expiration of 24 hours.
- Passwords must be hashed using bcrypt (10+ salt rounds).
- Database credentials and API secrets must be loaded via environment variables.

### 4.3 UI/UX Design Aesthetics
- Modern dark mode dashboard with clean slate/gray backgrounds and custom-colored neon active elements (Indigo/Emerald/Rose).
- Fully responsive design using Tailwind flex/grid layouts (Mobile, Tablet, Desktop).
- Smooth CSS transitions and micro-animations for card interactions and buttons.
- No plain HTML font defaults. Use Inter or Outfit google typography.
