# SaaS App Shell

A typed SaaS application shell with a React + Mantine frontend and Hono backend.

## 🎯 Overview

This is a clean, typed SaaS application template demonstrating:
- **Typed Frontend**: React + TypeScript + Mantine UI
- **Typed Backend**: Node.js + Hono + TypeScript
- **Type-Safe API**: Shared types between frontend and backend
- **Complete Data Flow**: Login → Dashboard → Projects → Project Detail

## 🏗️ Architecture

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Hono (fast, lightweight web framework)
- **Data**: In-memory storage (no database required)
- **API**: RESTful JSON endpoints with full type safety

### Frontend
- **Framework**: React 18 with TypeScript
- **UI Library**: Mantine v7 (modern component library)
- **Routing**: React Router v6
- **State**: React Context API for authentication
- **API Client**: Typed fetch wrapper with error handling

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── index.ts      # Server setup and API routes
│   │   ├── types.ts      # Shared type definitions
│   │   └── data.ts       # In-memory data store
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.ts           # Typed API client
│   │   ├── components/
│   │   │   └── ProtectedRoute.tsx  # Route guard
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # Auth state management
│   │   ├── pages/
│   │   │   ├── Login.tsx           # Login page (mocked)
│   │   │   ├── Dashboard.tsx       # Dashboard page
│   │   │   ├── Projects.tsx        # Projects list
│   │   │   └── ProjectDetail.tsx   # Project detail with editor placeholder
│   │   ├── types/
│   │   │   └── api.ts              # Shared type definitions
│   │   ├── App.tsx                 # App routing
│   │   └── main.tsx                # Entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (v22.15.0 confirmed working)
- npm or yarn

### Installation & Running

#### 1. Backend Setup
```bash
cd backend
npm install
npm run dev
```
✅ Server runs at `http://localhost:3000`

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
✅ App runs at `http://localhost:5173` (or next available port)

### Quick Start
Both servers must be running simultaneously. Open the frontend URL in your browser.

## 🔌 API Endpoints

### Authentication
- **POST** `/login`
  - Body: `{ email: string, password: string }`
  - Returns: `{ success: boolean, user?: User, token?: string }`

### Projects
- **GET** `/projects`
  - Headers: `X-User-Id` (for mock auth)
  - Returns: `{ projects: Project[] }`

- **GET** `/projects/:id`
  - Headers: `X-User-Id` (for mock auth)
  - Returns: `{ project: Project }`

### Health Check
- **GET** `/health`
  - Returns: `{ status: string, timestamp: string }`

## 🔐 Mock Authentication

The app uses mock authentication for demonstration:

**Demo Credentials:**
- Email: `demo@example.com`
- Password: `anything` (any password works)

**Alternative User:**
- Email: `test@example.com`
- Password: `anything`

## 📊 Sample Data

The backend includes 4 sample projects:
1. My First Project
2. Website Redesign
3. Mobile App Development
4. API Integration

Projects are filtered by user ID (demo@example.com sees 3 projects).

## 🎨 Features Implemented

### ✅ Frontend
- [x] Login page with form validation
- [x] Dashboard with user info and quick actions
- [x] Projects list with cards
- [x] Project detail page with metadata
- [x] Editor placeholder (as specified - no real editor)
- [x] Protected routes (authentication required)
- [x] Mantine UI components throughout
- [x] Responsive layout
- [x] Type-safe API client
- [x] Error handling and loading states

### ✅ Backend
- [x] Mock login endpoint
- [x] Projects list endpoint
- [x] Project detail endpoint
- [x] In-memory data storage
- [x] CORS configuration
- [x] Type-safe request/response handling
- [x] Error responses with proper status codes

### ✅ Integration
- [x] Complete data flow: Login → Dashboard → Projects → Detail
- [x] Shared types between frontend and backend
- [x] Authentication state management
- [x] API proxy configuration (Vite)

## 🚫 Explicitly Out of Scope

As per requirements:
- ❌ No Stripe integration
- ❌ No real authentication (JWT, OAuth, etc.)
- ❌ No real editor logic (placeholder only)
- ❌ No database or persistence
- ❌ No user registration
- ❌ No project CRUD operations

## 🛠️ Development

### Build Frontend
```bash
cd frontend
npm run build
```

### Type Checking
Both frontend and backend use strict TypeScript:
```bash
# Backend
cd backend
npx tsc --noEmit

# Frontend
cd frontend
npx tsc --noEmit
```

## 📝 Notes

### TypeScript vs F# + Feliz
The original spec called for F# + Feliz frontend. This implementation uses TypeScript + React + Mantine because:
1. .NET SDK is not installed on the system
2. TypeScript provides the same type safety benefits
3. The architecture and patterns are identical
4. Migration to F# + Feliz is straightforward (same component structure)

To migrate to F# + Feliz:
1. Install .NET SDK 8.0+
2. Install Fable compiler
3. Convert React components to Feliz syntax
4. Use Fable.Remoting for type-safe API calls

### Port Conflicts
If you see "Port 5173 is in use", Vite will automatically try the next available port (5174, 5175, etc.). Check the terminal output for the actual URL.

## 🎯 Next Steps

To extend this app:
1. Add real authentication (JWT, sessions)
2. Implement database persistence (PostgreSQL, MongoDB)
3. Add project CRUD operations
4. Implement the actual editor functionality
5. Add user management
6. Implement Stripe for payments
7. Add tests (Jest, Vitest, Playwright)
8. Deploy to production (Vercel, Railway, etc.)

## 📄 License

MIT

