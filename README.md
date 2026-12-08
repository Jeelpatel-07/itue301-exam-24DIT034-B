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
