# Task Management System

A full-stack task management application built with React, Node.js, Express, and MongoDB.

## Features
- User registration and login
- JWT-protected task APIs
- Create, edit, delete, and list tasks
- Task priority: Low, Medium, High
- Task status: Pending, In Progress, Completed
- Due dates, search, and filters
- Dashboard counts for total, pending, in-progress, and completed tasks
- Password hashing with bcryptjs
- Basic request validation and login rate limiting

## Requirements
- Node.js 18+
- MongoDB local installation or MongoDB Atlas connection string

## 1. Backend setup

Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_management_db
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

## 2. Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## API routes

### Authentication
- `POST /api/auth/register` — `{ "name": "...", "email": "...", "password": "..." }`
- `POST /api/auth/login` — `{ "email": "...", "password": "..." }`
- `GET /api/auth/me` — authenticated current user

### Tasks (all require `Authorization: Bearer <token>`)
- `GET /api/tasks` — optional query params: `search`, `status`, `priority`
- `POST /api/tasks` — create task
- `GET /api/tasks/:id` — get one task
- `PUT /api/tasks/:id` — update task
- `DELETE /api/tasks/:id` — delete task
- `GET /api/tasks/stats` — task counts

## Security notes
- Never commit `.env`.
- Use a unique, long `JWT_SECRET`.
- This is a learning/resume project, not a production-audited service.
- For production, add HTTPS, stronger validation, CSRF strategy if using cookies, logging, tests, and deployment-specific security review.
