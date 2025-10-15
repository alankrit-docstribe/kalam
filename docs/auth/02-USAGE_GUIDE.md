# Authentication System Usage Guide

This guide explains how to use the newly implemented authentication system with httpOnly cookies, token refresh, and workflow caching.

## Overview

The authentication system includes:
- ✅ **HttpOnly cookies** for secure token storage
- ✅ **Automatic token refresh** when access token expires
- ✅ **Workflow caching** to reduce payload size
- ✅ **TypeScript types** for type safety
- ✅ **Auth context** for easy state management

---

## 1. Setup - Add AuthProvider to your app

Update your `app/layout.tsx` or `app/providers.tsx`:

```tsx
import { AuthProvider } from "@/lib/context/auth-context";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

---

## 2. Using Authentication in Components

### Login Example

```tsx
"use client";

import { useState } from "react";
import { useAuth } from "@/lib/context/auth-context";

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await login(email, password);
      // User is now logged in, tokens are in httpOnly cookies
      // Redirect or update UI
      window.location.href = "/dashboard";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      {error && <p className="error">{error}</p>}
      <button type="submit" disabled={isLoading}>
        {isLoading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
```

### Accessing User Data

```tsx
"use client";

import { useAuth } from "@/lib/context/auth-context";

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.user.first_name}!</h1>
      <p>Email: {user?.user.email}</p>
      <p>Role: {user?.user.role}</p>
      <p>Client: {user?.client}</p>

      {/* Check permissions */}
      {user?.permissions.includes("analytics_view") && (
        <a href="/analytics">View Analytics</a>
      )}

      {/* Check feature flags */}
      {user?.feature_flags.includes("2FA_ENABLED") && (
        <div>Two-Factor Authentication is enabled</div>
      )}

      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## 3. Making API Calls with Auto Token Refresh

Use the `apiClient` for all authenticated API calls:

```tsx
import { apiClient } from "@/lib/utils/api-client";

// GET request
const data = await apiClient.get("/api/users");

// POST request
const result = await apiClient.post("/api/patients", {
  name: "John Doe",
  age: 30,
});

// PUT request
const updated = await apiClient.put("/api/patients/123", {
  status: "active",
});

// DELETE request
await apiClient.delete("/api/patients/123");
```

The `apiClient` automatically:
- Includes cookies with each request
- Detects 401 errors
- Refreshes the token
- Retries the failed request
- Redirects to login if refresh fails

---

## 4. Working with Workflows

### Get Cached Workflows

```tsx
import { workflowCache } from "@/lib/utils/workflow-cache";

// Get all cached config
const config = workflowCache.get();

// Get only workflows
const workflows = workflowCache.getWorkflows();

// Check if cache is valid
if (workflowCache.isValid()) {
  console.log("Cache is still fresh");
}

// Get cache age
const ageInHours = workflowCache.getCacheAge();
console.log(`Cache is ${ageInHours} hours old`);

// Clear cache (e.g., on logout)
workflowCache.clear();
```

### Using Workflows in Components

```tsx
"use client";

import { useEffect, useState } from "react";
import { workflowCache } from "@/lib/utils/workflow-cache";
import type { Workflow } from "@/lib/types/auth.types";

export default function WorkflowSelector() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  useEffect(() => {
    const cached = workflowCache.getWorkflows();
    if (cached) {
      setWorkflows(cached);
    }
  }, []);

  return (
    <div>
      <h2>Available Workflows</h2>
      {workflows.map((workflow) => (
        <div key={workflow.workflow_name}>
          <h3>{workflow.display_name}</h3>
          <p>Category: {workflow.category}</p>

          {/* Show buckets */}
          <div className="buckets">
            {workflow.bucket_config.map((bucket) => (
              <span key={bucket.key}>{bucket.name}</span>
            ))}
          </div>

          {/* Show statuses */}
          <div className="statuses">
            {workflow.status_config.map((status) => (
              <div key={status.key}>
                {status.display_name}
                {status.sub_statuses.length > 0 && (
                  <ul>
                    {status.sub_statuses.map((sub) => (
                      <li key={sub.key}>{sub.display_name}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

## 5. Protected Routes

Create a protected route component:

```tsx
"use client";

import { useAuth } from "@/lib/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
```

Use it in your pages:

```tsx
import { ProtectedRoute } from "@/components/protected-route";

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <div>Protected dashboard content</div>
    </ProtectedRoute>
  );
}
```

---

## 6. API Routes Overview

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/login` | POST | Login with email/password |
| `/api/auth/session` | GET | Check current session |
| `/api/auth/refresh` | POST | Refresh access token |
| `/api/auth/logout` | POST | Logout and clear cookies |

---

## 7. Security Features

### HttpOnly Cookies
- Tokens are stored in httpOnly cookies
- JavaScript cannot access tokens (prevents XSS attacks)
- Automatically sent with requests

### Token Expiration
- Access token: 1 hour
- Refresh token: 30 days
- Auto-refresh before expiration

### Secure Flag
- In production, cookies use `secure: true` (HTTPS only)
- In development, `secure: false` for localhost

---

## 8. TypeScript Types

All types are available in `@/lib/types/auth.types`:

```tsx
import type {
  User,
  UserSession,
  AuthToken,
  LoginResponse,
  Workflow,
  StatusConfig,
  BucketConfig,
  AppConfig,
} from "@/lib/types/auth.types";
```

---

## 9. Example: Complete Login Flow

```tsx
// 1. User enters credentials
await login("user@example.com", "password");

// 2. API route calls backend
// 3. Backend returns user data + tokens
// 4. Tokens stored in httpOnly cookies
// 5. User data stored in context
// 6. Workflows cached in localStorage
// 7. User redirected to dashboard

// Later, when making API calls:
const patients = await apiClient.get("/api/patients");

// If access token expired:
// 1. apiClient detects 401
// 2. Calls /api/auth/refresh
// 3. Gets new access token
// 4. Retries original request
// 5. Returns data seamlessly
```

---

## 10. Cache Management

Workflows are cached for 24 hours. To force refresh:

```tsx
import { workflowCache } from "@/lib/utils/workflow-cache";

// Clear and re-fetch on next login
workflowCache.clear();
await login(email, password);
```

---

## Notes

1. **Backend Integration**: Update the API endpoints in the route files if your backend uses different URLs
2. **Session Endpoint**: The `/api/auth/session` route assumes a `/auth/me` endpoint exists on your backend
3. **Refresh Endpoint**: Update the refresh route if your backend uses a different refresh mechanism
4. **Error Handling**: Add custom error handling based on your needs

---

## Troubleshooting

### Issue: "Not authenticated" on page refresh
- Check if cookies are being set correctly
- Verify `credentials: "include"` in fetch calls
- Ensure cookies aren't being blocked by browser

### Issue: Token refresh not working
- Check browser console for errors
- Verify the refresh endpoint URL is correct
- Check if refresh token is still valid (30 days)

### Issue: Workflows not loading
- Check localStorage in browser DevTools
- Verify cache isn't corrupted
- Try `workflowCache.clear()` and re-login
