# Development Guide

## Type System

### Shared Types
Both frontend and backend use identical type definitions for API contracts:

**Backend**: `backend/src/types.ts`
**Frontend**: `frontend/src/types/api.ts`

These files should be kept in sync. In a production app, consider:
- Using a monorepo with shared packages
- Generating types from OpenAPI/Swagger specs
- Using tRPC for end-to-end type safety

### Key Types

```typescript
interface User {
  id: string;
  email: string;
  name: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}
```

## API Client Architecture

The frontend uses a typed API client (`frontend/src/api/client.ts`) that:
1. Handles authentication headers automatically
2. Provides type-safe request/response handling
3. Throws typed errors for better error handling
4. Uses localStorage for session management

Example usage:
```typescript
const response = await api.login({ email, password });
const projects = await api.getProjects();
const project = await api.getProject(id);
```

## Authentication Flow

### Mock Implementation
1. User enters credentials on `/login`
2. Backend checks if user exists (any password accepted)
3. Backend returns mock token: `mock-token-{userId}-{timestamp}`
4. Frontend stores token and user in localStorage
5. Frontend includes token in subsequent requests
6. Backend uses `X-User-Id` header for user identification

### Production Considerations
For real authentication:
- Use JWT tokens with expiration
- Implement refresh token mechanism
- Add password hashing (bcrypt, argon2)
- Use secure HTTP-only cookies
- Add CSRF protection
- Implement rate limiting

## Routing

### Frontend Routes
- `/` → Redirects to `/login`
- `/login` → Public login page
- `/dashboard` → Protected dashboard
- `/projects` → Protected projects list
- `/projects/:id` → Protected project detail

### Protected Routes
Uses `ProtectedRoute` component that:
- Checks authentication state
- Redirects to login if not authenticated
- Renders children if authenticated

## State Management

### Authentication State
Managed by `AuthContext` (`frontend/src/context/AuthContext.tsx`):
- Provides `user`, `isAuthenticated`, `login()`, `logout()`
- Persists to localStorage
- Restores on page reload

### Component State
- Login: Form state, loading, errors
- Projects: Projects list, loading, errors
- ProjectDetail: Project data, loading, errors

## Styling

### Mantine UI
All components use Mantine v7:
- `@mantine/core` - Core components
- `@mantine/hooks` - Utility hooks
- `@tabler/icons-react` - Icon library

### Theme
Uses default Mantine theme. To customize:
```typescript
<MantineProvider theme={{ ... }}>
```

## Backend Architecture

### Server Setup
- Uses Hono framework with `@hono/node-server` adapter
- CORS enabled for `localhost:8080` and `localhost:5173`
- JSON request/response handling

### Data Layer
In-memory storage in `backend/src/data.ts`:
- `users[]` - Mock user accounts
- `projects[]` - Sample projects
- Helper functions for data access

### Error Handling
Consistent error responses:
```typescript
{
  error: string;    // Error type
  message: string;  // Human-readable message
}
```

## Development Workflow

### Making Changes

1. **Adding a new API endpoint:**
   - Add types to `backend/src/types.ts`
   - Copy types to `frontend/src/types/api.ts`
   - Implement route in `backend/src/index.ts`
   - Add client method in `frontend/src/api/client.ts`

2. **Adding a new page:**
   - Create component in `frontend/src/pages/`
   - Add route in `frontend/src/App.tsx`
   - Use `ProtectedRoute` if authentication required

3. **Modifying data structure:**
   - Update types in both frontend and backend
   - Update mock data in `backend/src/data.ts`
   - Update components that use the data

### Testing Locally

```bash
# Test backend
curl http://localhost:3000/health
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"test"}'

# Test frontend
# Open http://localhost:5173 in browser
```

## Common Issues

### Port Already in Use
Vite automatically finds next available port. Check terminal output.

### CORS Errors
Ensure backend CORS config includes your frontend URL.

### Type Mismatches
Keep `backend/src/types.ts` and `frontend/src/types/api.ts` in sync.

### Build Errors
Run `npm run build` to catch TypeScript errors before runtime.

## Performance Considerations

### Frontend
- React.StrictMode enabled for development
- Vite for fast HMR (Hot Module Replacement)
- Code splitting via dynamic imports (can be added)

### Backend
- Hono is extremely fast (benchmarks show ~3x faster than Express)
- In-memory data = instant responses
- No database overhead

## Security Notes

⚠️ **This is a demo app. Do NOT use in production without:**
- Real authentication and authorization
- Input validation and sanitization
- SQL injection prevention (if using database)
- XSS protection
- CSRF tokens
- Rate limiting
- Security headers (helmet.js)
- HTTPS in production
- Environment variables for secrets
- Proper error handling (don't leak stack traces)

## Deployment Considerations

### Frontend
- Build: `npm run build` in frontend/
- Deploy `dist/` folder to:
  - Vercel
  - Netlify
  - Cloudflare Pages
  - AWS S3 + CloudFront

### Backend
- Deploy to:
  - Railway
  - Render
  - Fly.io
  - AWS ECS/Lambda
  - DigitalOcean App Platform

### Environment Variables
Create `.env` files:
```
# Backend
PORT=3000
NODE_ENV=production
DATABASE_URL=...
JWT_SECRET=...

# Frontend
VITE_API_URL=https://api.yourapp.com
```

