# Backend Integration Complete ✅

## Overview

The authentication system has been updated to work with your actual backend API endpoints. The system uses **httpOnly cookies on the frontend only** - your backend doesn't need cookie support.

---

## How It Works

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (Frontend)                        │
│  - Tokens stored in httpOnly cookies (secure)               │
│  - JavaScript cannot access tokens                          │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Next.js API Routes (Proxy Layer)                │
│  - Reads tokens FROM cookies                                │
│  - Sends tokens TO backend via Authorization header         │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Your Backend API                          │
│  - Receives: Authorization: Bearer <token>                  │
│  - NO COOKIE SUPPORT NEEDED ✅                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Backend Endpoints Used

All endpoints use the base URL from `.env.local`:
```
NEXT_PUBLIC_APP_URL=https://kalaam.docstribe.com/kalaam/api/v1
```

### 1. Login
**Endpoint**: `POST /login`

**Request**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response**: (Your original login response with user, token, workflows, etc.)

---

### 2. Refresh Token
**Endpoint**: `POST /auth/refresh`

**Request Headers**:
```
Authorization: Bearer <access_token>
```

**Request Body**:
```json
{
  "refresh_token": "eyJhbGci..."
}
```

**Response**:
```json
{
  "access_token": "eyJhbGci...",
  "refresh_token": "eyJhbGci...",
  "token_type": "bearer",
  "expires_in": 3600,
  "user_id": "064En1pmETNHZKmbcyPMJFkUAeT2"
}
```

---

### 3. Get Current User
**Endpoint**: `GET /users/me`

**Request Headers**:
```
Authorization: Bearer <access_token>
```

**Response**:
```json
{
  "created_at": "2024-01-01T00:00:00Z",
  "department_id": "550e8400-e29b-41d4-a716-446655440001",
  "email": "user@example.com",
  "first_name": "John",
  "is_active": true,
  "is_verified": true,
  "last_login": "2024-01-15T10:30:00Z",
  "last_name": "Doe",
  "phone": "+1234567890",
  "role_id": "550e8400-e29b-41d4-a716-446655440000",
  "updated_at": "2024-01-15T10:30:00Z",
  "username": "johndoe"
}
```

---

### 4. Logout (Optional)
**Endpoint**: `POST /logout`

**Request Headers**:
```
Authorization: Bearer <access_token>
```

**Note**: Frontend clears cookies regardless of backend response.

---

## Updated Files

### ✅ API Routes Updated

1. **[app/api/auth/refresh/route.ts](app/api/auth/refresh/route.ts)**
   - Uses `/auth/refresh` endpoint
   - Sends access token in Authorization header
   - Sends refresh token in request body
   - Updates both tokens in httpOnly cookies

2. **[app/api/auth/session/route.ts](app/api/auth/session/route.ts)**
   - Uses `/users/me` endpoint
   - Validates session on page load
   - Returns user data

3. **[app/api/login/route.ts](app/api/login/route.ts)**
   - Already correctly using `/login` endpoint
   - Stores tokens in httpOnly cookies
   - Returns user session data

### ✅ Types Updated

**[lib/types/auth.types.ts](lib/types/auth.types.ts)**
- Added `User` type (from `/users/me`)
- Added `LoginUser` type (from `/login`)
- Added `RefreshTokenResponse` type
- Updated to match actual API responses

---

## Token Lifetimes

| Token | Lifetime | Cookie maxAge |
|-------|----------|---------------|
| **Access Token** | 60 minutes | 3600 seconds |
| **Refresh Token** | 30 days | 2592000 seconds |

---

## Security Features

### ✅ HttpOnly Cookies
- JavaScript cannot access tokens
- Protected from XSS attacks
- Automatically sent with API requests

### ✅ Automatic Refresh
- Access token refreshes automatically when expired
- User never gets logged out unexpectedly
- Seamless UX

### ✅ Token Rotation
- New tokens issued on refresh
- Reduces risk if token is compromised

### ✅ Secure Flag (Production)
- Cookies only sent over HTTPS in production
- Protected from MITM attacks

---

## Request Flow Examples

### Login Flow
```javascript
1. User enters email/password
   ↓
2. POST /api/login
   ↓
3. Next.js → POST {BASE_URL}/login
   ↓
4. Backend validates & returns tokens + user data
   ↓
5. Next.js stores tokens in httpOnly cookies
   ↓
6. Next.js returns user data (NO tokens in response)
   ↓
7. Frontend stores user in React Context
   ↓
8. Workflows cached in localStorage
```

### Authenticated API Call
```javascript
1. Component calls apiClient.get('/api/patients')
   ↓
2. Cookies automatically included in request
   ↓
3. Next.js API extracts access_token from cookie
   ↓
4. Next.js forwards to backend with Authorization header
   ↓
5a. Success → Return data
5b. 401 Error → Trigger refresh flow
```

### Token Refresh Flow
```javascript
1. API call returns 401 (token expired)
   ↓
2. apiClient detects 401, calls /api/auth/refresh
   ↓
3. Next.js extracts tokens from cookies
   ↓
4. POST {BASE_URL}/auth/refresh
   Headers: Authorization: Bearer <access_token>
   Body: { refresh_token: "..." }
   ↓
5. Backend returns new tokens
   ↓
6. Next.js updates cookies with new tokens
   ↓
7. apiClient retries original request
   ↓
8. Success!
```

---

## Testing Checklist

Test these scenarios:

- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Access protected route when authenticated
- [ ] Access protected route when not authenticated
- [ ] Make API call with valid token
- [ ] Token auto-refresh after 60 minutes
- [ ] Multiple API calls during refresh (deduplication)
- [ ] Logout clears cookies
- [ ] Session persists on page refresh
- [ ] Session validation on app mount

---

## Environment Variables

Required in `.env.local`:

```env
# Base API URL (already configured)
NEXT_PUBLIC_APP_URL=https://kalaam.docstribe.com/kalaam/api/v1

# Environment
NODE_ENV=production  # or development
```

---

## API Client Usage

Use the `apiClient` for all authenticated requests:

```typescript
import { apiClient } from "@/lib/utils/api-client";

// GET request
const patients = await apiClient.get('/api/patients');

// POST request
const newPatient = await apiClient.post('/api/patients', {
  name: 'John Doe',
  age: 30
});

// PUT request
const updated = await apiClient.put('/api/patients/123', {
  status: 'active'
});

// DELETE request
await apiClient.delete('/api/patients/123');
```

The API client automatically:
- Includes cookies (tokens) with each request
- Detects 401 errors
- Refreshes tokens when expired
- Retries failed requests
- Prevents duplicate refresh calls

---

## Common Issues & Solutions

### Issue: "No refresh token found"
**Cause**: User's refresh token cookie expired (30 days)
**Solution**: User needs to log in again

### Issue: "Invalid refresh token"
**Cause**: Backend rejected the refresh token
**Solution**: Clear cookies and redirect to login

### Issue: Cookies not being set
**Cause**: Domain mismatch or HTTPS issues
**Solution**:
- Check `secure` flag matches environment
- Verify domain in browser DevTools → Application → Cookies

### Issue: Token refresh loop
**Cause**: Backend not returning valid tokens
**Solution**: Check backend logs and token format

---

## Differences from Original Login Response

Your login response includes these fields that are NOT in `/users/me`:

| Field | In Login | In /users/me | Notes |
|-------|----------|--------------|-------|
| `id` | ✅ | ❌ | Login uses `id`, /users/me doesn't have it |
| `role` | ✅ (string) | ❌ | Login has `role`, /users/me has `role_id` |
| `permissions` | ✅ | ❌ | Login has user permissions |
| `username` | ❌ | ✅ | /users/me has username |
| `phone` | ❌ | ✅ | /users/me has phone |
| `department_id` | ❌ | ✅ | /users/me has department |

**Solution**: The `UserSession` type accepts both formats.

---

## Next Steps

1. ✅ Backend integration complete
2. 🔄 **Update your login form** to use `useAuth()` hook (see [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md))
3. 🔄 Test the login flow
4. 🔄 Test token refresh (wait 60 minutes or manually expire)
5. 🔄 Integrate with your patient management pages

---

## Support

All documentation:
- **[AUTH_USAGE.md](lib/AUTH_USAGE.md)** - Usage guide
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)** - Architecture overview
- **[MIGRATION_GUIDE.md](MIGRATION_GUIDE.md)** - Migration from Zustand
- **[BACKEND_INTEGRATION.md](BACKEND_INTEGRATION.md)** - This file

---

**Status**: ✅ Backend Integration Complete
**Date**: 2025-10-15
**Ready for**: Testing & Integration
