# Task Management System

A full-stack Task Management System that allows users to securely register, log in, create, manage, and track their daily tasks through an intuitive dashboard.

## Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Password Security:** Password hashing using bcryptjs.
- **Task Management:** Create, view, update, and delete tasks.
- **Task Priorities:** Categorize tasks as Low, Medium, or High.
- **Task Status:** Track tasks as Pending, In Progress, or Completed.
- **Due Dates:** Assign deadlines to tasks.
- **Search and Filtering:** Search tasks and filter by status and priority.
- **Dashboard:** View task statistics and progress.
- **Protected Routes:** Users can access and manage only their own tasks.
- **Input Validation:** Validate user inputs and handle errors.

## Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router
- Vite

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs

**Tools**
- Git
- GitHub
- VS Code
- Postman

## Project Structure

```text
task-management-system/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yatheesha-06/task-management.git
cd task-management
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a template.

Configure the environment variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_management_db
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

**Prerequisites:** Node.js, npm, and a running MongoDB instance.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get user's tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a specific task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats` | Get task statistics |

Protected endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer <your_token>
```

## Security

- Password hashing with bcryptjs.
- JWT-based authentication.
- Protected task management routes.
- Request rate limiting for login.
- Environment variables for sensitive configuration.
- Request body size limits and input validation.

## Future Improvements

- Task reminders and notifications.
- Drag-and-drop task organization.
- Team collaboration and task assignment.
- Deployment with a cloud database.
- Unit and integration testing.

## Author

**Yatheesha Cheepurupalli**

- GitHub: https://github.com/yatheesha-06
- Project Repository: https://github.com/yatheesha-06/task-management

---

*Developed as a full-stack web development project to practice authentication, REST API development, database integration, and React application development.*
