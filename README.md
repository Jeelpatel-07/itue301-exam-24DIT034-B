# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack MERN clinic appointment booking platform built for the ITUE301 Advanced Web Development Frameworks practical examination.

> **Current Stage:** Phase 1 (Project initialization and development environment setup). Database schemas, authentication, caching, event listeners, and booking workflows will be implemented in subsequent phases.

---

## Technologies Used

- **Frontend:** React, Vite, React Router (`react-router-dom`), `lucide-react`
- **Backend:** Node.js, Express.js (ES Modules), `cors`, `dotenv`
- **Planned Backend Modules (installed for upcoming phases):** `mongoose`, `bcrypt`, `jsonwebtoken`, `node-cache`
- **Development Tools:** `nodemon`

---

## Project Folder Structure

```text
.
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── events/
│   ├── listeners/
│   ├── middleware/
│   │   └── requestLogger.js
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js:** v18 or higher (tested with Node.js v20)
- **npm:** v9 or higher
- **MongoDB:** Local installation or MongoDB Atlas connection string (required in Phase 2+)

---

## Installation

### 1. Frontend Installation

```bash
cd frontend
npm install
```

### 2. Backend Installation

```bash
cd backend
npm install
```

> **Windows PowerShell note:** If your project directory path contains square brackets (`[ ]`), use `Set-Location -LiteralPath` when changing directories in PowerShell (for example: `Set-Location -LiteralPath ".\frontend"`).

---

## Environment Configuration

Never commit real `.env` files or credentials to Git. Create local `.env` files from the provided templates:

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```bash
# macOS / Linux / Git Bash
cp backend/.env.example backend/.env
```

```powershell
# Windows PowerShell
Copy-Item backend\.env.example backend\.env
```

Update the values in `backend/.env` as needed:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```bash
# macOS / Linux / Git Bash
cp frontend/.env.example frontend/.env
```

```powershell
# Windows PowerShell
Copy-Item frontend\.env.example frontend\.env
```

Default contents of `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

---

## Running the Application

Open two separate terminals at the project root.

### Start the Backend Server

From `backend/`:

```bash
# Production start
npm start

# Development start (auto-restarts on file changes)
npm run dev
```

The backend API listens on `http://localhost:5000` by default (or the `PORT` configured in `backend/.env`).

### Start the Frontend Development Server

From `frontend/`:

```bash
npm run dev
```

The React Vite dev server runs on `http://localhost:5173`.

To create a production frontend build:

```bash
cd frontend
npm run build
```

---

## Health-Check Endpoint

- **Method & URL:** `GET http://localhost:5000/api/v1/health`
- **Response (`200 OK`):**

```json
{
  "success": true,
  "message": "MediSlot API is running"
}
```

---

## Performance Evidence (Task 2 — Lazy Loading)

`DoctorPanel` is code-split using `React.lazy()` and wrapped in `<Suspense fallback="Loading doctor tools...">` on `/doctor`.

### Bundle-Size Comparison

| Build | Main JS Bundle Size |
|---|---|
| Before lazy loading | Not recorded |
| After lazy loading | 182.84 kB (gzip: 59.20 kB) |

- **Separate lazy chunk observed:** `dist/assets/DoctorPanel-CdXyzLOc.js` — `0.64 kB` (`gzip: 0.37 kB`).

### Required Verification Screenshots

1. **Build output screenshot:** `npm run build` terminal output showing `DoctorPanel` emitted as a separate JavaScript chunk.
2. **Network tab screenshot:** Browser DevTools **Network** tab with **Slow 3G** throttling enabled, showing the `DoctorPanel` JS chunk downloading only when `/doctor` is opened.

---

## REST API & Authentication (Task 3)

### API Endpoints (`/api/v1`)

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/register` | Public (assigns `patient`) |
| 2 | `POST` | `/api/v1/auth/login` | Public |
| 3 | `GET` | `/api/v1/doctors` | Public |
| 4 | `PATCH` | `/api/v1/doctors/:id` | Doctor (`authGuard`, `authorize('doctor')`) |
| 5 | `POST` | `/api/v1/appointments` | Patient (`authGuard`, `authorize('patient')`, `validateAppointment`) |
| 6 | `GET` | `/api/v1/appointments/my` | Patient (`authGuard`, `authorize('patient')`) |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Appointment owner (`authGuard` + owner check) |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | Doctor (`authGuard`, `authorize('doctor')`) |

### Authentication Flow (`bcryptjs` + JWT)

1. `POST /api/v1/auth/register` validates `name`, `email`, `password`, and `phone`, checks for duplicate email (`409`), hashes the password with `bcryptjs`, and creates a `patient` user (ignoring any client-supplied role).
2. `POST /api/v1/auth/login` verifies credentials with `bcryptjs` and signs a `1h` JWT containing `{ id, role }` using `JWT_SECRET`.
3. Protected routes verify `Authorization: Bearer <token>` in `authGuard` (`req.user = { id, role }`) and enforce role permissions with `authorize(...roles)`.

### Middleware Pipeline Order (`backend/server.js`)

1. `dotenv.config()` & `connectDB()`
2. `cors(...)` & `express.json()`
3. Global `requestLogger` (`[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` via `res.on('finish')`)
4. `/api/v1/health` & `/api/v1/*` route handlers (`authGuard` -> `authorize(...)` -> `validateAppointment` where applicable)
5. `notFoundHandler` (`404`)
6. Global `errorHandler` (`400`, `401`, `403`, `404`, `409`, `500` JSON responses without stack traces)

### HTTP Status Codes Used

- `200 OK` — Successful read, login, or update
- `201 Created` — Successful registration or appointment booking
- `400 Bad Request` — Validation errors, past dates, invalid ObjectId, or invalid status transition
- `401 Unauthorized` — Missing, invalid, or expired JWT / invalid login credentials
- `403 Forbidden` — Insufficient role or cancelling another user's appointment
- `404 Not Found` — Unknown route or missing doctor/appointment record
- `409 Conflict` — Duplicate email or unique-key conflict
- `500 Internal Server Error` — Unexpected server errors

### Richardson Maturity Model

- **Level Implemented:** **Level 2**
- The API organizes endpoints around resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) using appropriate HTTP verbs (`GET`, `POST`, `PATCH`) and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- Responses return structured JSON data without hypermedia (`HATEOAS`) links, so it implements Level 2 rather than Level 3.

---

## MongoDB, Schemas & Business Rules (Task 4)

### Local MongoDB Connection

- Configure `backend/.env` with `MONGO_URI=mongodb://127.0.0.1:27017/medislot`.
- `backend/server.js` connects via `connectDB()` (`backend/config/db.js`) before starting `app.listen(PORT)`.

### Mongoose Schemas & Validation

- **User (`backend/models/User.js`):** `name` (required), `email` (required, unique, lowercase), `password` (required, `select: false`), `phone` (10-digit regex `/^\d{10}$/`), `role` (`patient`, `doctor`, `admin`; default `patient`), `timestamps: true`.
- **Doctor (`backend/models/Doctor.js`):** `name` (required), `specialization` (required), `consultationFee` (required, `min: 100`, `max: 5000`), `isAvailable` (Boolean, default `true`), `timestamps: true`.
- **Appointment (`backend/models/Appointment.js`):** `appointmentNo` (required, unique), `patientId` (ref `User`, required), `doctorId` (ref `Doctor`, required), `date` (required Date stored at UTC midnight), `timeSlot` (enum `09:00`–`12:30`), `visitType` (`in-person` | `video`, default `in-person`), `fee` (`min: 0`), `status` (`booked`, `checked-in`, `in-consultation`, `completed`, `cancelled`; default `booked`), `timestamps: true`.

### Appointment Indexes

- Compound partial unique index: `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression` on active statuses (`booked`, `checked-in`, `in-consultation`, `completed`) so cancelled slots can be rebooked while preventing concurrent double booking.
- Query index: `{ patientId: 1, date: -1 }` for sorting a patient's appointments newest first.

### Doctor Seed Script

Run from `backend/`:

```bash
npm run seed
# or
node seed.js
```

Seeds three doctors (including unavailable `Dr. Amit Mehta`) and one `doctor`-role user (`doctor@medislot.com`) idempotently without duplicating existing records.

### Booking, Cancellation & Status Rules

- **Fee Calculation (Backend):** `in-person` = `doctor.consultationFee`; `video` = `Math.round(doctor.consultationFee * 0.8)`. Client-supplied fees are ignored.
- **Double Booking & Availability:** Rejects missing or unavailable doctors with `400`, past dates with `400`, and conflicting active slots with `409`.
- **Cancellation (`PATCH /api/v1/appointments/:id/cancel`):** Allowed only for the appointment owner when status is `booked`; frees the slot for future bookings.
- **Status Transitions (`PATCH /api/v1/appointments/:id/status`):** Doctor-only forward sequence `booked -> checked-in -> in-consultation -> completed` (backwards/skipped transitions return `400`).

---

## Caching, EventEmitter & Scaling (Task 5)

### Caching & Event Configuration

- **Cache Engine:** In-memory `node-cache` (`backend/utils/cache.js`)
- **Cache Key:** `doctors:all`
- **Cache TTL:** `60` seconds
- **Cache Invalidation:** `PATCH /api/v1/doctors/:id` deletes `doctors:all` only after a successful MongoDB update (next `GET /api/v1/doctors` returns `X-Cache: MISS`, subsequent requests within 60s return `X-Cache: HIT`).
- **EventEmitter:** `backend/events/appointmentEvents.js` emits `appointment-booked` (`appointmentNo`, `doctorName`, `date`, `timeSlot`) after `POST /api/v1/appointments` saves in MongoDB.
- **Reminder Listener:** `backend/listeners/reminderListener.js` (registered once on startup in `backend/server.js`) simulates an SMS reminder with a `2`-second delay asynchronously without blocking the HTTP `201` response.

### Cache Performance Measurements (`GET /api/v1/doctors`)

Measured against local Express + MongoDB (client fetch round-trip times; replace with your Postman/Thunder Client run if re-measured):

| Cache Type | Request 1 | Request 2 | Request 3 | Average |
|---|---|---|---|---|
| MISS | 17.94 ms | — | — | 17.94 ms |
| HIT | — | 6.40 ms | 4.56 ms | 5.48 ms |

## Scaling Analysis

- Multiple stateless Express backend instances can be scaled horizontally behind a load balancer as clinic traffic grows.
- In-memory `node-cache` (`doctors:all`) is local to a single Node.js process and is not shared across instances, so Redis should replace it for distributed shared caching and invalidation.
- In-process `EventEmitter` (`appointment-booked`) only notifies listeners inside the same Node.js instance, so a shared message broker or job queue (such as RabbitMQ, BullMQ, or Kafka) should replace it for reliable background reminders across workers.
- Concurrent appointment bookings across multiple instances require database-level atomic unique constraints (such as the partial unique index on `{ doctorId, date, timeSlot }`) or MongoDB transactions to prevent double-booking race conditions.
