# CAMPUSFLOW — Student Registration & Management System

A full-stack Student Registration and Management System built with **React.js**, **Tailwind CSS**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Key Features

- **Premium SaaS Dashboard**: Real-time KPI cards, interactive Chart.js analytics, activity timeline, recent registrations, and light/dark mode toggle.
- **Student Registration Form**: Auto-generated sequential Student ID (`STU-YYYY-XXXX`), profile photo upload with live preview, full client-side and server-side validation, duplicate email & register number protection, and toast notifications.
- **Student Directory & Management**: Live smart search, multi-criteria filtering (department, course, year, gender, status), sorting, pagination, quick status toggle (`Active` / `Inactive`), confirmation modal for deletion, and CSV export.
- **Dedicated Student Profile Page**: Personal, academic, contact, and guardian details with one-click **PDF Profile Export**.
- **Analytics Page**: 6-month enrollment velocity, department-wise distribution, year of study breakdown, and gender composition charts.
- **Settings Page**: Institution name & session preferences, table density, theme toggle, and live backend API health diagnostics.

---

## Project Structure

```text
student management/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── validateStudent.js
│   ├── models/
│   │   └── Student.js
│   ├── routes/
│   │   └── studentRoutes.js
│   ├── tests/
│   │   └── student.test.js
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested on v24)
- **npm** v9+
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on `mongodb://127.0.0.1:27017` OR a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster URI)

---

## Database & Environment Configuration

### 1. Backend Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure your MongoDB connection string:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/student_management
CLIENT_URL=http://localhost:5173
USE_LOCAL_FALLBACK_DB=false
```

> **Using MongoDB Atlas?** Replace `MONGO_URI` with your Atlas connection string:
> `MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/student_management?retryWrites=true&w=majority`

> **Running without an external MongoDB installation?** Set `USE_LOCAL_FALLBACK_DB=true` in `backend/.env` to use a disk-persisted embedded MongoDB engine (`backend/.local-mongodb`).

### 2. Frontend Environment (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_UPLOADS_BASE_URL=http://localhost:5000
```

---

## Installation & Running the Application

### Install Dependencies

```bash
# 1. Install backend dependencies
cd backend
npm install

# 2. Install frontend dependencies
cd ../frontend
npm install
```

### Start Backend & Frontend (Two Terminals)

**Terminal 1 — Start Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Start Frontend React App (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Open your browser and visit **`http://localhost:5173`**.

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/students/next-id` | Generate next sequential Student ID (`STU-YYYY-XXXX`) |
| `GET` | `/api/students/stats` | Real-time dashboard & analytics aggregations |
| `GET` | `/api/students/search?q=...` | Smart search across student records |
| `POST` | `/api/students` | Register a new student (supports `multipart/form-data` photo upload) |
| `GET` | `/api/students` | List students with search, filters, sorting, and pagination |
| `GET` | `/api/students/:id` | Get student details by `_id` or `studentId` |
| `PUT` | `/api/students/:id` | Update student details and optional profile photo |
| `PATCH` | `/api/students/:id/status` | Toggle student status (`Active` / `Inactive`) |
| `DELETE` | `/api/students/:id` | Permanently delete a student record |

---

## Running Backend Tests

```bash
cd backend
npm test
```
