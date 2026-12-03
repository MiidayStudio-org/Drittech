# Drittech - Clinic & Diagnostic Center Patient Flow Engine

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](https://opensource.org/licenses/MIT)
[![Stack](https://img.shields.io/badge/Stack-MERN%20%2B%20WebSockets-0F766E.svg)](https://react.dev)
[![Node](https://img.shields.io/badge/Node-%3E%3D18.0.0-3B82F6.svg)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%20ODM-10B981.svg)](https://www.mongodb.com)

> **Less Waiting. Better Patient Care.**  
> A production-oriented MERN SaaS application that coordinates outpatient queues, dynamic appointment scheduling, waiting-room TV displays, doctor clinical consultations, and digital diagnostic laboratory reports with real-time WebSocket synchronization.

---

## Six Interconnected User Experiences

```
                  +----------------------------------------------+
                  |                Users & Clients               |
                  +--------------+--------------+----------------+
                  | Receptionist |    Doctor    |    Patient     |
                  |   Console    |   Console    | Mobile Tracker |
                  +--------------+--------------+----------------+
                  |     Admin    |  Diagnostic  |  Waiting-Room  |
                  |   Analytics  |   Lab Desk   |   TV Display   |
                  +------+-------+------+-------+--------+-------+
                         |              |                |
                         v              v                v
            +---------------------------------------------------------+
            |               Frontend (React 19 + Vite)                |
            |  TanStack Query | Axios Interceptors | SCSS Tokens      |
            +---------------------------+-----------------------------+
                                        | (HTTP REST / WebSocket)
                                        v
            +---------------------------------------------------------+
            |               Backend (Node.js & Express)               |
            |  +--------------------+   +--------------------------+  |
            |  |  JWT & RBAC Auth   |   |  Real-Time Socket Engine |  |
            |  +--------------------+   +--------------------------+  |
            |  +--------------------+   +--------------------------+  |
            |  | Dynamic Wait Model |   |  AI Report Summarizer    |  |
            |  +--------------------+   +--------------------------+  |
            |  +--------------------+   +--------------------------+  |
            |  | Multi-Tenant Scope |   |  Audit Logging Trail     |  |
            |  +--------------------+   +--------------------------+  |
            +-------------+---------------------------+---------------+
                          |                           |
                          v                           v
            +---------------------------+   +-------------------------+
            |     MongoDB Database      |   |  Private Object Storage |
            |  (Date-scoped Sequences)  |   |  (Expiring Signed URLs) |
            +---------------------------+   +-------------------------+
```

1. **Public Marketing Website:** Static, clinical-grade SaaS showcase with product overview, solutions for polyclinics and pathology labs, security guides, and live contact form submission.
2. **Receptionist Console:** Rapid patient intake, automatic date-scoped queue token sequencing, priority triage flags, day/week appointment calendar, check-in dispatch, and duplicate record detection.
3. **Doctor Clinical Workspace:** Distraction-free two-column consultation view, personal schedule timeline with leave blocking, atomic 1-click patient calling, autosaved clinical draft notes, ICD-10 diagnosis selector, prescription builder, and direct diagnostic test ordering.
4. **Diagnostic Laboratory Workspace:** Full specimen tracking lifecycle (`ordered` -> `sample_collected` -> `processing` -> `awaiting_review` -> `published`), structured biochemistry flags, plain-language AI patient summaries, and encrypted PDF report uploads.
5. **Patient Mobile Tracker & Health Portal:** Multi-step dynamic appointment booking wizard with QR check-in passes and `.ics` calendar export, mobile-first token tracker with real-time wait estimation and ~15m turn approaching alerts, plus authenticated medical report history with 15-minute expiring signed download links.
6. **Waiting-Room TV Display Screen (`/display/:clinicId/:departmentId`):** Full-screen display optimized for wall monitors with Web Audio API chime synthesizer, active call highlights, and zero patient PII exposure.

---

## Quick Start

### 1. Prerequisites
- **Node.js:** v18+ (tested on Node v20/v22/v26)
- **MongoDB:** Local instance on `mongodb://127.0.0.1:27017/drittech` or MongoDB Atlas URI

### 2. Install Monorepo Dependencies
```bash
npm run install:all
```

### 3. Seed Realistic Demonstration Data
```bash
npm run seed
```

### 4. Launch Development Servers (Concurrent Backend & Frontend)
```bash
npm run dev
```

- **Frontend Client:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5000](http://localhost:5000)
- **Public TV Waiting Room:** [http://localhost:5173/display/all/all](http://localhost:5173/display/all/all)
- **Guest Patient Tracker:** [http://localhost:5173/track/track_james_wilson_demo_token_123](http://localhost:5173/track/track_james_wilson_demo_token_123)

---

## Demo Account Switcher

The `/login` screen includes a **1-click quick role switcher** for testing:

| Role | Email Address | Password | Primary Workspace Route |
| :--- | :--- | :--- | :--- |
| **Doctor** | `doctor.sarah@drittech.com` | `doctor123` | `/app/doctor` |
| **Receptionist** | `reception@drittech.com` | `reception123` | `/app/reception` |
| **Lab Technician** | `lab@drittech.com` | `lab123` | `/app/lab` |
| **Clinic Admin** | `clinicadmin@drittech.com` | `admin123` | `/app/admin` |
| **Patient Portal** | `patient@drittech.com` | `patient123` | `/patient` |
| **Super Admin** | `admin@drittech.com` | `admin123` | `/app/admin` |

---

## Technology Stack

- **Frontend:**
  - **Framework:** React 19, Vite 6, React Router DOM v7
  - **State & Sync:** TanStack Query, Socket.IO Client, Axios with interceptors
  - **Styling:** Modular SCSS design system (Clinical Teal `#0F766E`, Alabaster `#F7F9F8`, Obsidian Dark app workspace)
  - **Data Visualization:** Recharts, Lucide React Icons, QRCode
- **Backend:**
  - **Runtime:** Node.js, Express.js
  - **Database:** MongoDB & Mongoose ODM (partial unique indexes, schema validations)
  - **Real-Time:** Socket.IO with clinic, department, user, and token room partitioning
  - **Authentication:** JWT HttpOnly cookie sessions with refresh token rotation
  - **Scheduling & Jobs:** `node-cron` for auto no-show marking and 24-hour appointment reminders
  - **Storage & Security:** Multer private storage, HMAC-SHA256 expiring download tokens, Helmet, Rate Limiting
- **Machine Learning (`ml/`):**
  - Gradient Boosted Wait-Time Regression model (`ml/wait-time/train.py`)
  - Rule-based & LLM-compatible diagnostic report summarizer (`ml/report-summarizer/`)

---

## Repository Structure

```
Drittech/
├── client/                     # Frontend Single Page Application
│   ├── public/                 # Static assets & icons
│   └── src/
│       ├── components/         # Reusable UI library & scheduling components
│       ├── context/            # AuthContext, SocketContext
│       ├── pages/              # Marketing, Auth, Reception, Doctor, Lab, Patient, Admin, TV
│       ├── services/           # Axios apiClient, appointmentService, schedulingService, etc.
│       └── styles/             # SCSS tokens, mixins, global base styles
├── server/                     # Backend REST API & WebSocket Server
│   ├── scripts/                # Database seeder (seed.js)
│   ├── src/
│   │   ├── config/             # Database connection, env, storage, sockets
│   │   ├── controllers/        # Auth, Appointments, Scheduling, Queue, Consultation, Lab, Analytics
│   │   ├── middleware/         # Authenticate, RBAC authorize, rateLimit, upload, validate
│   │   ├── models/             # Mongoose schemas (User, Appointment, DoctorSchedule, etc.)
│   │   ├── routes/             # RESTful API route definitions
│   │   └── services/           # Scheduling engine, queue engine, wait estimator, cron, audit, lab
│   └── tests/                  # Automated integration & unit tests (api.test.mjs, scheduling.test.mjs)
├── docs/                       # Architecture, database schema, security & API docs
├── ml/                         # Machine learning wait-time & report summarizer models
├── LICENSE                     # MIT License
└── package.json                # Monorepo root scripts & configuration
```

---

## Dynamic Appointment Booking & Scheduling Engine

A dynamic appointment scheduling system driven by admin-configurable doctor hours, break intervals, holidays, exceptions, and live WebSocket synchronization.

### Data Models

- **[DoctorSchedule](server/src/models/DoctorSchedule.js):** Multi-tenant per-doctor weekly hours, shifts (`start`, `end`), breaks (`start`, `end`, `label`), slot duration (e.g., 15 mins), buffer time (e.g., 5 mins), max daily appointments, and timezone.
- **[ScheduleException](server/src/models/ScheduleException.js):** Date ranges for clinic-wide holidays or individual doctor leaves (`type: 'leave' | 'holiday' | 'custom_hours'`) that block slots in real time.
- **[AppointmentType](server/src/models/AppointmentType.js):** Configurable consultation types (e.g., Consultation, Comprehensive Health Check, Follow-up) with custom durations that resize candidate booking slots.
- **[ClinicSchedulingPolicy](server/src/models/ClinicSchedulingPolicy.js):** Admin-level policies controlling advance booking window (e.g., 30 days), minimum lead time notice (e.g., 2 hours), cancellation/reschedule cutoff (e.g., 4 hours), and auto no-show grace period (e.g., 30 minutes).
- **[Appointment](server/src/models/Appointment.js):** Full appointment lifecycle (`pending`, `confirmed`, `scheduled`, `checked_in`, `in_consultation`, `completed`, `cancelled`, `no_show`, `rescheduled`) with a compound unique partial index `{ doctorId: 1, startTime: 1 }` to prevent concurrent double-booking.

### API Reference

| Method | Endpoint | Description | Auth Roles |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/scheduling/availability` | Dynamically computed available slots accounting for shifts, breaks, leaves, lead time, and active bookings | All authenticated |
| `GET` | `/api/v1/scheduling/calendar-summary` | Month-level availability summary for calendar date pickers | All authenticated |
| `GET` | `/api/v1/scheduling/types` | List active appointment types | All authenticated |
| `POST` / `PUT` | `/api/v1/scheduling/types` | Create or update appointment types | `super_admin`, `clinic_admin` |
| `GET` / `POST` | `/api/v1/scheduling/doctor-schedule` | Retrieve and save per-doctor weekly shifts and slot rules | Admin, Doctor |
| `GET` / `POST` / `DELETE` | `/api/v1/scheduling/exceptions` | Manage holidays and doctor leaves | Admin, Doctor |
| `GET` / `PUT` | `/api/v1/scheduling/policy` | Read and update clinic booking window and cancellation cutoffs | `super_admin`, `clinic_admin` |
| `GET` | `/api/v1/scheduling/analytics` | Scheduling KPIs: bookings/day, no-show rate, cancellation rate, doctor utilization | Admin, Receptionist, Doctor |
| `GET` | `/api/v1/appointments` | Filter appointments by date, doctor, department, or status (scoped to patient ownership for patients) | All authenticated |
| `POST` | `/api/v1/appointments` | Atomic slot booking with concurrency lock, policy checks, idempotency, and notifications | Patient, Receptionist, Admin |
| `POST` | `/api/v1/appointments/:id/cancel` | Cancel appointment with cancellation cutoff enforcement | Patient, Receptionist, Admin |
| `POST` | `/api/v1/appointments/:id/reschedule` | Reschedule appointment to a new date and slot | Patient, Receptionist, Admin |
| `POST` | `/api/v1/appointments/:id/check-in` | Check in patient, transition to `checked_in`, and issue real-time queue token | Receptionist, Admin |
| `POST` | `/api/v1/appointments/:id/no-show` | Mark appointment as no-show | Receptionist, Admin |

### Socket.IO Events

- `slot:locked`: Emitted when an appointment is booked or reserved. Connected client calendars and wizards immediately remove the slot.
- `slot:released`: Emitted on cancellation or rescheduling. The previously held slot becomes available to other users.
- `appointment:created`: Broadcasts new appointment data to the clinic and doctor rooms.
- `appointment:updated`: Dispatched on check-in, status changes, or no-show transitions.
- `appointment:cancelled`: Broadcasts appointment cancellation to connected staff and patient rooms.

---

## Security & Privacy Engineering

- **HttpOnly Cookie JWTs:** Access and refresh tokens are stored in secure HttpOnly cookies, guarding against XSS token exfiltration.
- **Strict Role-Based Access Control:** Clinical consultation notes are restricted exclusively to doctors and clinical administrators. Receptionists and laboratory staff are denied access at both the API and route tiers.
- **Multi-Tenant Boundary Enforcement:** Queries and WebSocket subscriptions are scoped by clinic tenant.
- **Data Minimization on Public Displays:** The TV display screen and mobile guest tracker never display patient PII, phone numbers, or clinical notes.
- **Expiring HMAC Signed URLs:** Lab PDF reports are stored in private storage and accessed only through signed tokens that expire after 15 minutes.
- **Immutable Audit Logging:** Login, registration, appointment actions, clinical consultation drafts, lab report uploads, and status transitions are recorded with timestamp and IP address.

---

## Seeding & Testing

Seed demo data (~30 appointments, doctor schedules, exceptions, and policies):

```bash
npm run seed
```

Run automated tests across both backend and frontend:

```bash
# Run full monorepo test suite (server + client)
npm run test

# Run server Vitest suite individually
npm run test --prefix server

# Run client Vitest suite individually
npm run test --prefix client
```

---

## License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
