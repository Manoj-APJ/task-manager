# TaskFlow — Modern MERN Stack Task Management System

A full-stack, responsive Task Management System built with the **MERN** stack (MongoDB Atlas, Express.js, React, Node.js), featuring JWT authentication, real-time analytics aggregation with Recharts, optimistic UI updates, debounced search, dark mode, and responsive UX.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Recharts, Lucide React, React Router DOM v6
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, CORS, Dotenv
- **Database**: MongoDB Atlas (or local MongoDB)
- **State & Data Fetching**: React Context (`AuthContext`, `ThemeContext`), `useState`, `useEffect`, and custom `useApi` hook

---

## Features

### Backend
- **User Authentication**: Secure signup and login with email regex validation, bcrypt password hashing (min 8 characters), and 7-day signed JWT tokens.
- **Task Management**: Full CRUD endpoints scoped strictly to authenticated users (`req.userId`), preventing unauthorized access or modifications.
- **Compound Database Indexes**: Optimized queries on `{ userId, status }`, `{ userId, priority }`, `{ userId, dueDate }`, and `{ userId, createdAt }`.
- **Aggregation Analytics**:
  - `GET /api/tasks/analytics/summary`: Computes total tasks, completed, pending, completion percentage, and tasks pending today using a MongoDB `$facet` aggregation pipeline.
  - `GET /api/tasks/analytics/daily?days=7`: Groups completed tasks by completion date over the past 7 days via MongoDB aggregation pipeline with zero-filled missing days for clean charts.
- **Global Error Handling**: Standardized error shape `{ error: { message, code } }` with Mongoose and JWT error handlers.

### Frontend
- **Polished Aesthetics & Dark Mode**: Modern glassmorphic cards, gradients, smooth transitions, and persistent dark/light mode toggle.
- **7-Day Completion Bar Chart**: Interactive daily completion bar chart with customized tooltips and responsive container.
- **Optimistic UI Updates**: Instant status toggle and deletion updates that rollback seamlessly with an alert toast on API errors.
- **Client-Side Quick Sorting**: Sorting by Due Date, Priority, or Created At instantly re-sorts loaded tasks client-side without refetching.
- **Debounced Search**: 300ms debounce on title search to prevent unnecessary API overhead.
- **Skeleton Loading Screens**: Polished skeleton loaders for statistics cards, chart, and task items instead of jarring spinners.
- **Responsive Layout**: Mobile-first design tested across mobile (~375px) and desktop (~1280px+).

---

## Project Structure

```
task_manager/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection logic
│   │   ├── controllers/
│   │   │   ├── authController.js     # Signup, Login, Me handlers
│   │   │   ├── taskController.js     # Task CRUD & toggle complete handlers
│   │   │   └── analyticsController.js# Aggregation summary & daily analytics
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT verification middleware
│   │   │   └── errorMiddleware.js    # Global error handler & AppError
│   │   ├── models/
│   │   │   ├── User.js               # User model with email format validation
│   │   │   └── Task.js               # Task model with enums and compound indexes
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # /api/auth routes
│   │   │   ├── taskRoutes.js         # /api/tasks routes
│   │   │   └── analyticsRoutes.js    # /api/tasks/analytics routes
│   │   └── server.js                 # Express app initialization
│   ├── .env.example                  # Sample environment variables
│   ├── .env                          # Local environment variables
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js             # API fetch wrapper with Bearer token injection
│   │   ├── components/
│   │   │   ├── CompletionChart.jsx   # Recharts 7-day daily completed bar chart
│   │   │   ├── FilterBar.jsx         # Status, priority dropdowns, debounced search
│   │   │   ├── Navbar.jsx            # Header with user pill, dark mode, logout
│   │   │   ├── Skeletons.jsx         # Loading skeleton placeholders
│   │   │   ├── StatCard.jsx          # Metric cards (Total, Completed, Pending Today)
│   │   │   ├── TaskItem.jsx          # Task row with optimistic checkbox and badges
│   │   │   ├── TaskList.jsx          # Table with client-side sort & pagination
│   │   │   ├── TaskModal.jsx         # Unified Create/Edit task modal form
│   │   │   └── Toast.jsx             # Notification banners
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Global auth state & session validator
│   │   │   └── ThemeContext.jsx      # Dark/light theme state
│   │   ├── hooks/
│   │   │   ├── useApi.js             # Custom data-fetching hook
│   │   │   └── useDebounce.js        # Debounce hook (300ms)
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx     # Main protected dashboard
│   │   │   ├── LoginPage.jsx         # Login screen
│   │   │   └── SignupPage.jsx        # Registration screen
│   │   ├── App.jsx                   # React Router route definitions
│   │   ├── index.css                 # Tailwind CSS styles & design tokens
│   │   └── main.jsx                  # React DOM mount point
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## API Reference

### Auth Endpoints (`/api/auth`)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/signup` | Register new user with email and password (min 8 chars). Returns JWT and user object. |
| `POST` | `/login` | Authenticate user with email and password. Returns JWT and user object. |
| `GET` | `/me` | Retrieve authenticated user profile (Protected). |

### Task Endpoints (`/api/tasks`)
*All task routes require Bearer token in the `Authorization` header.*

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/` | Create a new task (`title`, `description`, `status`, `priority`, `dueDate`). |
| `GET` | `/` | List tasks with query params (`status`, `priority`, `search`, `page`, `limit`, `sortBy`, `order`). |
| `PUT` | `/:id` | Update task fields (verifies ownership before modification). |
| `DELETE` | `/:id` | Delete task (verifies ownership before removal). |
| `PATCH` | `/:id/complete` | Toggle task completion status (`Done` <-> `Todo`) and manage `completedAt`. |

### Analytics Endpoints (`/api/tasks/analytics`)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/summary` | Returns `{ total, completed, pending, completionPercentage, pendingToday }` via MongoDB aggregation. |
| `GET` | `/daily?days=7` | Returns array of `{ date: "YYYY-MM-DD", completedCount }` for the last N days. |

---

## Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB Atlas account (free M0 tier) or local MongoDB instance

### 2. Environment Setup

#### Backend Configuration
Copy `.env.example` to `.env` in the `backend/` directory:
```bash
cp backend/.env.example backend/.env
```

Configure `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/task_manager?retryWrites=true&w=majority
JWT_SECRET=your_secure_jwt_secret_key_here
```

### 3. Running Locally

#### Start the Backend Server:
```bash
cd backend
npm install
npm run dev
```
Backend will start on `http://localhost:5000`.

#### Start the Frontend Application:
```bash
cd frontend
npm install
npm run dev
```
Frontend will be available at `http://localhost:3000`.


---

## Deployment & Production Configuration

### Architecture Overview
- **Frontend**: Deployed on **Vercel** as a static Single Page Application with SPA routing rewrites.
- **Backend**: Deployed on a Node.js hosting platform (e.g. **Render**, **Railway**, **Fly.io**, **AWS**, or **VPS**) connected to MongoDB Atlas.
- **Communication**: The frontend communicates directly with the backend API via the `VITE_API_BASE_URL` environment variable.

### 1. Backend Deployment (Render / Railway / Fly.io)
1. Deploy the `backend/` directory to your hosting provider.
2. Set the required production environment variables:
   - `PORT`: Port assigned by host (or 5001)
   - `MONGODB_URI`: MongoDB Atlas connection string
   - `JWT_SECRET`: Strong random secret key
   - `CORS_ORIGIN`: Your Vercel frontend URL (e.g. `https://task-manager-gilt-one-15.vercel.app`)
3. Verify backend health endpoint at `https://<your-backend-domain>/api/health`.

### 2. Frontend Deployment (Vercel)
1. Import the repository in Vercel.
2. Configure Project Settings:
   - **Root Directory**: `frontend` (or leave as root if using monorepo settings)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_API_BASE_URL`: `https://<your-backend-domain>/api` (e.g. `https://task-manager-api.onrender.com/api`)
4. Deploy / Redeploy to apply the environment variables.
