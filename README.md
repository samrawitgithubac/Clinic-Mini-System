# Clinic Mini System

Simple full-stack mini clinical system with:

- Express backend with JWT authentication
- Next.js frontend (App Router)
- Connected login, create appointment, list, filter, and status update flow
- PostgreSQL persistence

## Project Structure

- `backend` - Express API
- `frontend` - Next.js UI

## Backend Setup

1. Go to backend:
   - `cd backend`

2. Create PostgreSQL database:
   - `CREATE DATABASE clinic_mini_system;`
3. Install dependencies:
   - `npm install`
4. Configure backend `.env`:
   - `DATABASE_URL=postgresql://postgres:postgres@localhost:5432/clinic_mini_system`
   - `ADMIN_EMAIL=admin@clinic.com`
   - `ADMIN_PASSWORD=Admin@12345`
5. Run backend:
   - `npm run dev`

Backend runs on `http://localhost:4000`.

### Backend Endpoints

- `POST /api/auth/signup` (patient signup)
- `POST /api/auth/login` (patient/admin login)
- `POST /api/auth/forgot-password` (send reset link email)
- `POST /api/auth/reset-password` (set new password with token)
- `GET /api/appointments` (JWT required)
- `POST /api/appointments` (patient only)
- `PATCH /api/appointments/:id/status` (admin only)

Default admin login comes from backend `.env`:

- Email: `ADMIN_EMAIL`
- Password: `ADMIN_PASSWORD`

## Frontend Setup

1. Go to frontend:
   - `cd frontend`

2. Install dependencies:
   - `npm install`
3. Run frontend:
   - `npm run dev`

Frontend runs on `http://localhost:3000`.

## Pages

- `/login`
- `/forgot-password`
- `/reset-password`
- `/appointments`
- `/appointments/new`
- `/signup`

## Features Added

- Patient signup and login
- Patient creates appointment requests
- Admin reviews all requests and accepts/rejects/completes
- Appointment status workflow: `pending`, `accepted`, `rejected`, `completed`
