# Budget Planner

A full-stack personal finance management application with an integrated AI assistant. Users can track income, manage expenses across multiple categories, set and monitor budget goals, and get contextual financial advice through a conversational AI interface powered by the Groq API.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Data Models](#data-models)
- [Pages and Routing](#pages-and-routing)
- [Authentication](#authentication)

---

## Overview

Budget Planner is a two-tier web application. The backend is a REST API built with Node.js and Express, persisting data in MongoDB. The frontend is a React single-page application built with Vite that communicates with the backend through Axios.

The AI assistant feature sends the user's financial context along with their chat history to the Groq language model API, which returns natural-language financial advice including formatted tables, breakdowns, and recommendations.

---

## Tech Stack

### Backend
| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express 4 |
| Database | MongoDB via Mongoose 8 |
| Authentication | JSON Web Tokens (jsonwebtoken) + bcryptjs |
| Validation | express-validator |
| AI Integration | Groq SDK |
| Environment | dotenv |
| Dev Server | nodemon |

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite 5 |
| Routing | React Router DOM 6 |
| State / Data Fetching | TanStack React Query 5 |
| UI Components | Radix UI primitives + shadcn/ui |
| Styling | Tailwind CSS 3 + tailwindcss-animate |
| Animations | Framer Motion |
| Charts | Recharts |
| Markdown Rendering | react-markdown + remark-gfm |
| Theme | next-themes |
| HTTP Client | Axios |
| Icons | Lucide React |

---

## Project Structure

```
budget-planner/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── ai.controller.js
│   │   ├── analytics.controller.js
│   │   ├── auth.controller.js
│   │   ├── budgetGoal.controller.js
│   │   ├── expense.controller.js
│   │   └── income.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js      # JWT verification
│   │   └── error.middleware.js     # Global error handler
│   ├── models/
│   │   ├── BudgetGoal.model.js
│   │   ├── Expense.model.js
│   │   ├── Income.model.js
│   │   └── User.model.js
│   ├── routes/
│   │   ├── ai.routes.js
│   │   ├── analytics.routes.js
│   │   ├── auth.routes.js
│   │   ├── budgetGoal.routes.js
│   │   ├── expense.routes.js
│   │   └── income.routes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── components/             # Shared UI components
    │   ├── contexts/
    │   │   ├── AuthContext.jsx     # Auth state and token management
    │   │   └── BudgetContext.jsx   # Currency and budget state
    │   ├── hooks/                  # Custom React hooks
    │   ├── pages/
    │   │   ├── auth/               # Login, Signup, ForgotPassword
    │   │   ├── AIChat.jsx
    │   │   ├── Analytics.jsx
    │   │   ├── BudgetGoals.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Expenses.jsx
    │   │   ├── Income.jsx
    │   │   ├── LandingPage.jsx
    │   │   └── Settings.jsx
    │   ├── services/
    │   │   └── api.js              # Axios instance with auth interceptors
    │   ├── types/
    │   │   └── budget.js           # Currency definitions and constants
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── vite.config.js
```

---

## Features

**Dashboard**
A summary view of the current month showing total income, total expenses, net savings, and AI-generated insights. Insights are dynamically rotated on each visit so the user sees different observations about their financial data.

**Expense Tracking**
Add, edit, and delete expenses. Each expense is assigned to one of the following categories: Food & Dining, Transportation, Entertainment, Shopping, Health, Bills & Utilities, Education, Travel, or Other. Filtering and sorting are available within the page.

**Income Tracking**
Log income entries with a source label, amount, date, and optional note.

**Budget Goals**
Set a spending limit per category. The page displays each goal as a card with a progress bar showing how much of the limit has been consumed by recorded expenses that month.

**Analytics**
Visual charts powered by Recharts showing spending trends over time, category breakdowns, and income vs. expense comparisons.

**AI Financial Assistant**
A full chat interface where users can ask questions about their finances in natural language. The chat is session-based and persists across page refreshes using localStorage. The AI has access to the user's financial data and can produce advice, comparisons, and formatted tables rendered directly in the chat.

**Settings**
Users can update their profile (name, phone, location, occupation), change currency, toggle dark/light theme, and update their password.

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- MongoDB running locally on the default port (27017), or a MongoDB Atlas connection string
- A Groq API key (for the AI chat features)

---

### Backend Setup

```bash
cd backend
npm install
```

Create or update the `.env` file in the `backend/` directory (see [Environment Variables](#environment-variables) below).

Start the server:

```bash
# Production
npm start

# Development with auto-restart
npm run dev
```

The API will be available at `http://localhost:5000`.

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## Environment Variables

All environment variables live in `backend/.env`. A working template:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/budgetplanner
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-120b
CLIENT_URL=http://localhost:5173
```

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used to sign JWTs. Use a long random string in production |
| `JWT_EXPIRES_IN` | Token expiry duration (e.g. `7d`, `24h`) |
| `GROQ_API_KEY` | API key obtained from console.groq.com |
| `GROQ_MODEL` | Groq model identifier to use for chat completions |
| `CLIENT_URL` | Frontend origin, used for CORS |

---

## API Reference

All routes are prefixed with `/api`. Protected routes require an `Authorization: Bearer <token>` header.

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | No | Create a new account |
| POST | `/login` | No | Log in and receive a JWT |
| GET | `/me` | Yes | Get the authenticated user's profile |
| PUT | `/me` | Yes | Update profile fields |
| PUT | `/me/password` | Yes | Change password |

### Expenses — `/api/expenses`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Yes | List all expenses for the logged-in user |
| POST | `/` | Yes | Create a new expense |
| PUT | `/:id` | Yes | Update an expense |
| DELETE | `/:id` | Yes | Delete an expense |

### Income — `/api/income`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Yes | List all income records |
| POST | `/` | Yes | Create an income record |
| PUT | `/:id` | Yes | Update an income record |
| DELETE | `/:id` | Yes | Delete an income record |

### Budget Goals — `/api/goals`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Yes | List all budget goals |
| POST | `/` | Yes | Create a budget goal |
| PUT | `/:id` | Yes | Update a budget goal |
| DELETE | `/:id` | Yes | Delete a budget goal |

### Analytics — `/api/analytics`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/` | Yes | Aggregated spending and income data for charts |

### AI — `/api/ai`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/chat` | Yes | Send a chat message; returns AI reply with financial context |
| POST | `/insights` | Yes | Generate a fresh set of AI-driven insights for the dashboard |

### Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Returns `{ status: "ok", timestamp }` |

---

## Data Models

### User
```
name         String   required
email        String   required, unique
password     String   hashed with bcrypt (min 6 chars)
phone        String
location     String
occupation   String
currency     String   default: "USD"
theme        String   "dark" | "light", default: "dark"
```

### Expense
```
userId       ObjectId  ref: User
amount       Number    required, min 0
category     String    enum of 9 categories
date         String    "YYYY-MM-DD"
note         String
currency     String    default: "USD"
```

### Income
```
userId       ObjectId  ref: User
amount       Number    required, min 0
source       String    required
date         String    "YYYY-MM-DD"
note         String
currency     String    default: "USD"
```

### BudgetGoal
```
userId       ObjectId  ref: User
category     String    enum of 9 categories
limit        Number    required, min 0
currency     String    default: "USD"
```

---

## Pages and Routing

| Path | Page | Protected |
|---|---|---|
| `/` | Landing page | No |
| `/login` | Login | No |
| `/signup` | Sign up | No |
| `/forgot-password` | Forgot password | No |
| `/dashboard` | Dashboard with AI insights | Yes |
| `/expenses` | Expense manager | Yes |
| `/income` | Income manager | Yes |
| `/budget` | Budget goals | Yes |
| `/analytics` | Charts and analytics | Yes |
| `/ai-chat` | AI chat assistant | Yes |
| `/settings` | Profile and preferences | Yes |

---

## Authentication

The application uses stateless JWT authentication. On successful login or registration, the backend returns a token which the frontend stores in localStorage. The Axios instance in `src/services/api.js` attaches this token to every outgoing request via a request interceptor. Protected routes on the backend verify the token with the `auth.middleware.js` middleware before allowing access.

Passwords are hashed using bcrypt with a cost factor of 12 before being stored. The `User` model's `toJSON` method strips the password field from any response object automatically.
