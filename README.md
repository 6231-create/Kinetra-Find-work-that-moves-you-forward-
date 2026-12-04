# Kinetra — Career & Internship Portal (Capstone Project 4)

A full-stack **Job & Internship Portal** built with the MERN stack (**MongoDB, Express.js, React, Node.js, Tailwind CSS**) featuring JWT authentication, bcrypt password hashing, role-based access control (`candidate`, `employer`, `admin`), PDF resume uploads, visual application pipeline tracking, skill-match scoring, company discovery, notifications, and admin moderation.

---

## Core Features

- **Authentication & Role Onboarding:** Registration with role selection (`Candidate` or `Employer`), JWT login, logout, protected routes, account settings, password change, and password reset flow.
- **Candidate Portal:** Profile & resume builder (headline, bio, skills, education, experience, GitHub/LinkedIn/Portfolio links), PDF resume upload, one-click job/internship applications, duplicate application prevention, status tracking, withdrawal, and listing reports.
- **Employer / Recruiter Portal:** Company profile & logo upload, create/edit/publish/close/delete job & internship listings, applicant filtering, resume inspection, interview scheduling, recruiter notes, and status updates (`applied`, `shortlisted`, `interview`, `offered`, `rejected`).
- **Search & Discovery:** Keyword search, filters for job type, work mode (`Remote`, `Hybrid`, `On-Site`), experience level, location, skills, sorting, and pagination.
- **Notifications & Admin Console:** Real-time notification feed for application status changes, new applicants, company verification, and moderation actions. Admin panel for platform KPIs, company verification, user activation/deactivation, and reported listing resolution.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 19, Vite, React Router 7, Tailwind CSS v4, Axios, Lucide Icons, React Hot Toast |
| Backend | Node.js, Express.js, Express Validator, Multer, Helmet, Morgan, CORS |
| Database | MongoDB with Mongoose ODM |
| Authentication | JSON Web Tokens (`jsonwebtoken`) + `bcryptjs` |

---

## Project Structure

```text
talentbridge-portal/
├── client/
│   ├── src/
│   │   ├── components/     # Navbar, DashboardLayout, JobCard, StatusBadge, ConfirmModal, ProtectedRoute, Footer
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Public pages + candidate/, employer/, admin/ dashboards
│   │   └── services/       # Axios API client & file URL helper
│   └── vite.config.js
├── server/
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Auth, Candidate, Company, Job, Application, Notification, Admin
│   ├── middleware/         # JWT auth, role authorization, multer uploads, centralized error handling
│   ├── models/             # User, CandidateProfile, Company, Job, Application, Notification, Report
│   ├── routes/             # REST API route modules
│   ├── utils/              # Token helper & database seed script
│   └── server.js
└── README.md
```

---

## Environment Variables

Create `server/.env` (see `server/.env.example`):

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Backend HTTP port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/kinetra` |
| `JWT_SECRET` | Secret key for signing JWT access tokens | *(use a long random secret)* |
| `JWT_EXPIRES_IN` | Token expiration duration | `7d` |
| `CLIENT_URL` | Allowed CORS frontend origin | `http://localhost:5173` |
| `NODE_ENV` | Runtime mode | `development` |

---

## Local Setup & Run Guide

1. **Install dependencies:**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Configure environment:**
   Copy `server/.env.example` to `server/.env` and verify `MONGODB_URI` points to your running MongoDB instance (local `mongod` or MongoDB Atlas).

3. **Seed demo data (recommended):**
   ```bash
   cd server
   npm run seed
   ```

4. **Start Backend & Frontend in separate terminals:**
   ```bash
   # Terminal 1 (Backend on http://localhost:5000)
   cd server
   npm run dev

   # Terminal 2 (Frontend on http://localhost:5173)
   cd client
   npm run dev
   ```

---

## Demo Credentials (Created by `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@kinetra.dev` | `Admin@123` |
| **Employer 1 (Verified)** | `recruiter@novatech.dev` | `Employer@123` |
| **Employer 2 (Pending)** | `hr@finpulse.dev` | `Employer@123` |
| **Candidate 1** | `aarav@student.dev` | `Candidate@123` |
| **Candidate 2** | `priya@student.dev` | `Candidate@123` |

---

## Database Schema Overview

- **User:** `name`, `email` (unique), `passwordHash`, `role` (`candidate` | `employer` | `admin`), `isActive`, `resetPasswordToken`, `resetPasswordExpires`
- **CandidateProfile:** `userId` (ref User), `headline`, `phone`, `location`, `bio`, `skills[]`, `education[]`, `experience[]`, `links { portfolio, github, linkedin }`, `resumeUrl`, `resumeOriginalName`
- **Company:** `ownerId` (ref User), `name`, `description`, `website`, `logoUrl`, `industry`, `location`, `size`, `recruiterTitle`, `verificationStatus` (`pending` | `verified` | `rejected`)
- **Job:** `companyId` (ref Company), `postedBy` (ref User), `title`, `description`, `responsibilities[]`, `type`, `workMode`, `location`, `compensation { min, max, currency, period, label }`, `skills[]`, `experienceLevel`, `eligibility`, `openings`, `deadline`, `status`, `applicantsCount`
- **Application:** `jobId` (ref Job), `candidateId` (ref User), `resumeSnapshot { url, originalName }`, `coverLetter`, `status`, `recruiterNotes`, `interviewDate`, `appliedAt` *(unique compound index on `jobId + candidateId`)*
- **Notification:** `userId` (ref User), `title`, `message`, `type`, `relatedUrl`, `readAt`
- **Report:** `reporterId` (ref User), `jobId` (ref Job), `reason`, `details`, `status`, `adminNote`

---

## API Endpoint List

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register Candidate or Employer
- `POST /api/auth/login` — Authenticate user & issue JWT
- `GET /api/auth/me` — Get current user & role profile *(Protected)*
- `PUT /api/auth/account` — Update account name *(Protected)*
- `PUT /api/auth/change-password` — Change password *(Protected)*
- `POST /api/auth/forgot-password` — Generate password reset code
- `POST /api/auth/reset-password` — Reset password using code

### Candidates (`/api/candidates`)
- `GET /api/candidates/profile` — Get candidate profile *(Candidate)*
- `PUT /api/candidates/profile` — Update personal info, skills, education, experience, links *(Candidate)*
- `POST /api/candidates/resume` — Upload PDF resume *(Candidate)*
- `GET /api/candidates/bookmarks` — Get candidate's saved jobs *(Candidate)*
- `POST /api/candidates/bookmarks/:jobId` — Toggle job bookmark *(Candidate)*
- `GET /api/candidates/:userId` — View candidate profile *(Employer / Admin)*

### Companies (`/api/companies`)
- `GET /api/companies` — Public companies directory & open role counts
- `GET /api/companies/me` — Get own company profile *(Employer)*
- `PUT /api/companies/me` — Update own company profile *(Employer)*
- `POST /api/companies/logo` — Upload company logo *(Employer)*
- `GET /api/companies/:id` — Public company details & active openings

### Jobs (`/api/jobs`)
- `GET /api/jobs` — Search, filter, sort, facet counts & paginate published openings
- `GET /api/jobs/stats` — Public platform statistics
- `GET /api/jobs/employer/my-jobs` — List employer's openings *(Employer)*
- `GET /api/jobs/:id` — Get job details & candidate's application status
- `POST /api/jobs` — Create job/internship opening *(Employer)*
- `PUT /api/jobs/:id` — Update opening *(Owner Employer / Admin)*
- `DELETE /api/jobs/:id` — Delete opening *(Owner Employer / Admin)*
- `POST /api/jobs/:id/report` — Report a job listing *(Protected)*

### Applications (`/api/applications`)
- `POST /api/applications/jobs/:jobId` — Submit application with resume snapshot *(Candidate)*
- `GET /api/applications/my` — List candidate's applications *(Candidate)*
- `PATCH /api/applications/:id/withdraw` — Withdraw own application *(Candidate)*
- `GET /api/applications/employer` — List applicants for employer's jobs *(Employer)*
- `PATCH /api/applications/:id/status` — Update stage, interview date & notes *(Employer)*

### Notifications (`/api/notifications`)
- `GET /api/notifications` — List deduplicated notifications & unread count *(Protected)*
- `PATCH /api/notifications/:id/read` — Mark notification read *(Protected)*
- `PATCH /api/notifications/read-all` — Mark all read *(Protected)*
- `DELETE /api/notifications/clear-read` — Clear all read notifications *(Protected)*
- `DELETE /api/notifications/:id` — Delete notification *(Protected)*

### Admin (`/api/admin`) — *(Admin only)*
- `GET /api/admin/overview` — Platform statistics
- `GET /api/admin/users` — List all users
- `PATCH /api/admin/users/:id/status` — Activate/deactivate user
- `GET /api/admin/companies` — List companies
- `PATCH /api/admin/companies/:id/verify` — Verify/reject company
- `GET /api/admin/reports` — List reported listings
- `PATCH /api/admin/reports/:id` — Dismiss/resolve report & remove listing
- `GET /api/admin/jobs` — List all platform openings
