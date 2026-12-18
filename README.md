# CareerTrack — Smart Job Application Management System

CareerTrack is a full-stack MERN (**MongoDB, Express.js, React.js, Node.js**) web application designed to help students and job seekers organize job applications, monitor recruitment stages, schedule and update interview rounds, and track placement outcomes in one centralized SaaS-style dashboard.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Folder Structure](#folder-structure)
5. [Architecture Diagram](#architecture-diagram)
6. [MongoDB Configuration](#mongodb-configuration)
7. [Installation Instructions](#installation-instructions)
8. [Environment Variables](#environment-variables)
9. [Running the Application](#running-the-application)
10. [API Documentation](#api-documentation)
11. [Testing Instructions](#testing-instructions)
12. [Screenshots](#screenshots)
13. [Code0 AI Development Documentation](#code0-ai-development-documentation)
14. [Known Limitations](#known-limitations)

---

## Problem Statement

Students and active job seekers routinely apply to dozens of companies across job boards, campus placement portals, and company career pages. Managing these applications in scattered spreadsheets or notes leads to missed interview dates, forgotten assessment deadlines, lost recruiter notes, and poor visibility into overall conversion rates.

**CareerTrack** solves this by providing a secure, single-source-of-truth platform where each user can log applications, track status transitions (`Applied` -> `Assessment` -> `Interview` -> `Selected` / `Rejected`), manage multi-round interview schedules, and inspect real-time progress analytics.

---

## Features

- **User Authentication & Security**
  - Registration and login with `bcryptjs` password hashing and `JWT` token authentication.
  - Protected React routes and Express authorization middleware ensuring users only access their own records.
  - Comprehensive validation and centralized API error handling (duplicate email checks, invalid ObjectId handling, password rules).
- **Analytics Dashboard**
  - Summary cards for **Total Applications**, **Applied**, **Interviews Scheduled**, **Selected**, and **Rejected**.
  - Interactive status breakdown donut chart, stage pipeline bar chart, and job-type distribution (`Full-time`, `Internship`, `Remote`).
  - Highlighted **Upcoming Interviews** panel with countdown badges (`Today`, `Tomorrow`, `In X days`) and **Recent Applications** feed.
- **Full Application Management (CRUD)**
  - Create, view, edit, and delete applications with company name, job role, location, job type, application date, salary/package, status, interview date/time, multi-round interview details, job description, and personal notes.
  - Inline quick-status updates from both the applications list and detail view.
- **Interview Management**
  - Dedicated `/interviews` workspace separating upcoming scheduled interviews from past/active rounds.
  - Multi-round interview tracker (round name, date, time, mode `Online`/`Onsite`/`Phone`, status `Scheduled`/`Completed`/`Cancelled`, notes) with quick modal updates.
- **Search, Filtering & Sorting**
  - Live search by company name or job role.
  - Filter by status and job type; sort by newest date, oldest date, company A–Z, or interview date.
  - Helpful empty states when no records exist or no results match filters.
- **Profile Management**
  - View account info and update name, headline, target role, location, phone, and portfolio/GitHub URL.
- **Responsive SaaS UI**
  - Clean white/slate aesthetic with blue and purple accents, fixed desktop sidebar, mobile slide-over drawer, confirmation modals, loading indicators, and toast notifications.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18 (Vite), JavaScript, Tailwind CSS, React Router DOM v6, Axios, Lucide React Icons |
| **Backend** | Node.js, Express.js (MVC Architecture), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Database** | MongoDB, Mongoose ODM |
| **Testing** | Node.js Test Runner (`node --test`), Supertest, `mongodb-memory-server` |

---

## Folder Structure

```text
Career track/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── app.js                      # Express app setup, CORS, routes & error middleware
│   ├── server.js                   # Entry point connecting MongoDB & starting HTTP server
│   ├── config/
│   │   └── db.js                   # Mongoose connection helper
│   ├── controllers/
│   │   ├── authController.js       # Register, login, current user (/me)
│   │   ├── applicationController.js# Application CRUD, search, filter, sort & ownership checks
│   │   ├── dashboardController.js  # MongoDB aggregation stats & upcoming interviews
│   │   └── userController.js       # User profile update
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification (protect)
│   │   └── errorMiddleware.js      # 404 & centralized Mongoose/JWT/AppError handler
│   ├── models/
│   │   ├── User.js                 # User schema with bcrypt pre-save hashing
│   │   └── Application.js          # Application + embedded InterviewRound schemas
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── userRoutes.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   └── tests/
│       └── api.test.js             # End-to-end API integration test suite
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx                 # Route definitions & providers
        ├── main.jsx
        ├── index.css
        ├── constants/
        │   └── applicationOptions.js
        ├── context/
        │   ├── AuthContext.jsx
        │   └── ToastContext.jsx
        ├── services/
        │   └── api.js              # Axios instance with JWT interceptor
        ├── components/
        │   ├── ApplicationForm.jsx
        │   ├── ConfirmModal.jsx
        │   ├── DashboardCharts.jsx
        │   ├── EmptyState.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── PublicOnlyRoute.jsx
        │   ├── SidebarLayout.jsx
        │   ├── StatCard.jsx
        │   └── StatusBadge.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── DashboardPage.jsx
            ├── ApplicationsPage.jsx
            ├── AddApplicationPage.jsx
            ├── EditApplicationPage.jsx
            ├── ApplicationDetailsPage.jsx
            ├── InterviewsPage.jsx
            └── ProfilePage.jsx
```

---

## Architecture Diagram

```mermaid
flowchart LR
    User["Job Seeker (Browser)"] --> React["React + Vite + Tailwind UI"]
    React -->|"Axios + Bearer JWT"| Router["Express REST API (/api/*)"]
    Router --> AuthMW["JWT Auth Middleware"]
    AuthMW --> Controllers["MVC Controllers (Auth, Applications, Dashboard, Users)"]
    Controllers --> Mongoose["Mongoose ODM Models (User, Application)"]
    Mongoose --> MongoDB[("MongoDB Database")]
    Router --> ErrorMW["Centralized Error Middleware"]
```

---

## MongoDB Configuration

CareerTrack uses two primary MongoDB collections via Mongoose:

### 1. `users` Collection
- `name` (String, required)
- `email` (String, required, unique, lowercase, validated)
- `password` (String, required, min 6 chars, hashed via `bcryptjs`, excluded from default queries)
- `headline`, `targetRole`, `location`, `phone`, `portfolioUrl` (optional profile strings)
- `createdAt`, `updatedAt` (timestamps)

### 2. `applications` Collection
- `userId` (ObjectId ref `User`, indexed)
- `companyName` (String, required)
- `jobRole` (String, required)
- `location` (String)
- `jobType` (`Full-time` | `Internship` | `Remote`)
- `salary` (String)
- `applicationDate` (Date, required)
- `status` (`Applied` | `Assessment` | `Interview` | `Selected` | `Rejected`)
- `interviewDate` (Date, optional)
- `interviewTime` (String, optional)
- `interviewRounds` (Array of `{ roundName, date, time, mode, status, notes }`)
- `description` (String)
- `notes` (String)
- `createdAt`, `updatedAt` (timestamps)

You can connect either to a local MongoDB instance (`mongodb://127.0.0.1:27017/careertrack`) or a MongoDB Atlas cluster URI in `backend/.env`.

---

## Installation Instructions

### Prerequisites
- Node.js `v18+` (verified on `v24.13.0`)
- npm `v9+`
- MongoDB Community Server (local) or MongoDB Atlas URI

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd "Career track"
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and update values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/careertrack
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`, optional when using Vite dev proxy)
Copy `frontend/.env.example` to `frontend/.env` if deploying frontend and backend on separate origins:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security Note:** Never commit `.env` files to Git. Both `backend/.env` and `frontend/.env` are excluded in `.gitignore`.

---

## Running the Application

Open two terminal windows:

### Start Backend Server
```bash
cd backend
npm run dev
```
The API server starts on `http://localhost:5000` (health check: `GET /api/health`).

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
The React UI starts on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

### Production Frontend Build
```bash
cd frontend
npm run build
```
## Screenshots 

> - **Login Page:** '<img width="1661" height="1068" alt="Screenshot 2026-12-18 151328" src="https://github.com/user-attachments/assets/17a0b6ec-d36e-4d61-b85d-7e29eb80272e" />'

> - **Home Page:** '<img width="1900" height="1018" alt="Screenshot 2026-12-18 151140" src="https://github.com/user-attachments/assets/e10611ef-ca62-42e8-b7f4-99fed38cbab7" />'

> - **DashBoard:** '<img width="1911" height="1036" alt="Screenshot 2026-12-18 150937" src="https://github.com/user-attachments/assets/9b2d92a3-7c1f-45f4-a078-e98ae4cdd1b7" />'

> - **My applications:** '<img width="1901" height="1001" alt="Screenshot 2026-12-18 151210" src="https://github.com/user-attachments/assets/43a9d2dc-afb3-4bcf-bf48-93ed9fa754c6" />'

> - **Add Application:** '<img width="1858" height="1017" alt="Screenshot 2026-12-18 151231" src="https://github.com/user-attachments/assets/366ac28a-1c28-4caa-aad5-4ce7322d2d9d" />'

> - **Interviews:**' <img width="1897" height="1021" alt="Screenshot 2026-12-18 151254" src="https://github.com/user-attachments/assets/34a3e925-1e4c-4612-9589-f5d00093b46e" />'

> - **Profile:**' <img width="1905" height="1018" alt="Screenshot 2026-12-18 151316" src="https://github.com/user-attachments/assets/90184a7b-5d07-4010-9176-72d69aeefdfa" />'

## Project Demonstration
[Watch CareerTrack Demo]
Careertracker.mp4
---
## Experience 
Code0 was used as an AI-assisted development tool during the development of CareerTrack – Smart Job Application Management System. It supported project understanding, code analysis, debugging, and implementation improvements.
## Tasks
Specific Tasks Performed Using Code0

1. Project Architecture Analysis

- Analyzed the MERN stack project structure.
- Understood the interaction between React frontend, Node.js backend, Express.js APIs, and MongoDB database.
- Reviewed the organization of frontend and backend folders.

2. Backend API Development and Review

- Reviewed REST API routes and controllers.
- Analyzed CRUD operations for job applications.
- Reviewed authentication and request-handling logic.

3. MongoDB Database Integration

- Analyzed MongoDB Atlas connectivity.
- Reviewed Mongoose schemas and database operations.
- Identified potential database connection and data-handling issues.

4. Frontend and Backend Integration

- Reviewed React components and API communication.
- Analyzed login, registration, application forms, and dashboard functionality.
- Checked frontend data flow and API response handling.

5. Debugging and Code Quality

- Used AI assistance to investigate potential frontend and backend errors.
- Reviewed input validation and error handling.
- Identified possible improvements and testing scenarios.

Outcome

Code0-assisted analysis helped improve understanding of the application architecture, identify potential issues, and support development and debugging throughout the CareerTrack project.

Project Verification

- Screenshots of AI-assisted development activities.
- Project source code and GitHub repository.
- Application demonstration video.
## API Documentation

All protected endpoints require the header:
```http
Authorization: Bearer <jwt_token>
```

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`). Returns `201`, JWT & user object. |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`). Returns `200`, JWT & user object. |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user profile. |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/applications` | Private | Create a new job application for the logged-in user. |
| `GET` | `/api/applications` | Private | List user's applications. Supports `?search=`, `?status=`, `?jobType=`, `?sort=newest\|oldest\|company\|interview`. |
| `GET` | `/api/applications/:id` | Private | Fetch a single owned application (`400` invalid ID, `403` forbidden, `404` not found). |
| `PUT` | `/api/applications/:id` | Private | Update application fields, status, interview date/time, or interview rounds. |
| `DELETE` | `/api/applications/:id` | Private | Delete an owned application. |

### Dashboard & Profile
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/dashboard/stats` | Private | Returns summary counts, status & job type breakdowns, 5 recent applications, and upcoming interviews. |
| `PUT` | `/api/users/profile` | Private | Update `name`, `headline`, `targetRole`, `location`, `phone`, and `portfolioUrl`. |

---

## Testing Instructions

### Automated Backend Integration Tests
The backend includes an automated test suite in `backend/tests/api.test.js` using Node's built-in test runner, Supertest, and `mongodb-memory-server` covering all 10 required workflows:
1. User registration, validation & duplicate email detection
2. User login & `/api/auth/me` session check
3. Creating job applications
4. Viewing saved applications
5. Editing application details
6. Deleting applications
7. Updating application statuses & interview rounds
8. Dashboard aggregation statistics
9. Search, status filtering & empty-match handling
10. Unauthorized access (`401`), cross-user ownership checks (`403`), invalid MongoDB ID (`400`), and profile updates

Run the suite with:
```bash
cd backend
npm test
```

### Manual End-to-End Verification Checklist
1. Register a new account on `/register` and confirm redirect to `/dashboard`.
2. Log out from the sidebar and log back in on `/` or `/login`.
3. Add a new application on `/applications/new` with an upcoming interview date.
4. Confirm Dashboard stat cards, charts, Upcoming Interviews, and Recent Applications update.
5. Search and filter applications on `/applications` and verify empty states on unmatched queries.
6. Update status inline, edit details on `/applications/:id/edit`, update interview rounds on `/interviews`, and delete a test entry.
7. Update profile details on `/profile` and verify persistence after page refresh.

---

## Code0 AI Development Documentation

> **Transparency Note:** Per project guidelines against fabricating AI usage logs, no Code0 VS Code extension activity was invented during automated scaffolding. When performing interactive development and review inside VS Code with the **Code0 VS Code Extension**, record 3–5 verified sessions below using this exact structure:

| # | Activity Performed | How Code0 Assisted | What Was Independently Verified | Final Outcome |
| --- | --- | --- | --- | --- |
| 1 | React Component Development | *(Record actual Code0 prompt/assistance used for React UI components, e.g., `ApplicationForm.jsx` or `DashboardCharts.jsx`)* | *(Record manual browser & Vite build verification)* | *(Pending developer log)* |
| 2 | Express API Implementation | *(Record actual Code0 assistance for controllers/routes/middleware)* | *(Record Postman/Supertest API verification)* | *(Pending developer log)* |
| 3 | MongoDB Schema & Integration | *(Record actual Code0 assistance for Mongoose schemas & aggregations)* | *(Record MongoDB Compass/test verification)* | *(Pending developer log)* |
| 4 | Debugging & Error Resolution | *(Record actual bug fixed with Code0)* | *(Record reproduction & fix verification)* | *(Pending developer log)* |
| 5 | Testing & Code Refactoring | *(Record actual test cases or refactoring done with Code0)* | *(Record `npm test` run results)* | *(Pending developer log)* |

---

## Known Limitations

- **MongoDB Required at Runtime:** Running the full stack locally requires either a local MongoDB service (`mongod`) or a MongoDB Atlas connection string in `backend/.env`.
- **Single-User Workspace:** Applications are strictly private per user; recruiter/mentor sharing or CSV export is not included in v1.
- **No Email/Push Reminders:** Upcoming interviews are highlighted inside the Dashboard and Interviews page rather than sent via external email or calendar invites.
- **Password Reset Flow:** Current authentication supports registration, login, and profile updates; forgot-password email recovery is planned for a future iteration.
