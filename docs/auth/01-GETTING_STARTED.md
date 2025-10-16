# Getting Started with Authentication

**Quick introduction to the Kalaam authentication system**

---

## 🎯 What is This?

This is a **secure, production-ready authentication system** for the Kalaam healthcare platform. It handles user login, token management, and session persistence with enterprise-grade security.

---

## ✨ Why This System?

### The Problem
Healthcare applications need to:
- ✅ Keep user sessions secure (patient data is sensitive)
- ✅ Prevent token theft (XSS attacks are common)
- ✅ Maintain user sessions seamlessly (no annoying logouts)
- ✅ Load quickly (large response payloads slow things down)

### The Solution
This authentication system provides:
- 🔐 **HttpOnly Cookies** - JavaScript can't access tokens (prevents XSS)
- 🔄 **Auto Token Refresh** - Users stay logged in seamlessly
- 💾 **Workflow Caching** - Faster load times, less bandwidth
- 🎯 **Type Safety** - TypeScript catches errors before runtime

---

## 🚀 What Can You Do With This?

### 1. User Authentication
```tsx
// Login
await login("user@example.com", "password");

// Check if logged in
if (isAuthenticated) {
  console.log(user.first_name);
}

// Logout
await logout();
```

### 2. Protected Routes
```tsx
// Only logged-in users can access this page
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>
```

### 3. Authenticated API Calls
```tsx
// Automatically includes auth tokens
const patients = await apiClient.get("/api/patients");
```

### 4. Workflow Management
```tsx
// Access cached healthcare workflows
const workflows = useWorkflows();
const opWorkflow = workflows.getWorkflow("op");
```

---

## 🏗️ How It Works (Simple Version)

```
1. User logs in
   ↓
2. Tokens stored in secure cookies
   ↓
3. User data stored in React Context
   ↓
4. Workflows cached for 24 hours
   ↓
5. All API calls automatically authenticated
   ↓
6. Tokens refresh automatically after 1 hour
```

---

## 🔐 Security Features Explained

### HttpOnly Cookies
**What**: Special cookies that JavaScript can't read
**Why**: Even if a hacker injects malicious code, they can't steal tokens
**Result**: Your users' sessions are protected from XSS attacks

### Automatic Token Refresh
**What**: Access tokens expire after 60 minutes, but refresh automatically
**Why**: Short-lived tokens are more secure, but users don't want to re-login constantly
**Result**: Security + great user experience

### Token Rotation
**What**: Every refresh gives you a new set of tokens
**Why**: Limits the damage if a token is compromised
**Result**: Even if a token leaks, it expires quickly

---

## 📦 What's Included?

### Frontend Components
- `useAuth()` - Hook to access authentication state
- `useWorkflows()` - Hook to access healthcare workflows
- `AuthProvider` - Wraps your app to provide auth context

### API Layer
- Login/Logout endpoints
- Token refresh endpoint
- Session validation endpoint
- Automatic retry on auth failures

### Utilities
- `apiClient` - HTTP client with built-in auth
- `workflowCache` - Smart caching for workflows
- TypeScript types for everything

---

## 🎓 Learning Path

### I'm a Frontend Developer
1. ✅ Read this page (you're here!)
2. → Go to [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md) to see code examples
3. → Reference [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md) if you need details

### I'm a Backend Developer
1. ✅ Read this page
2. → Go to [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md) for API specs
3. → Done! Your backend doesn't need cookie support

### I'm Migrating Existing Code
1. ✅ Read this page
2. → Go to [04-MIGRATION.md](04-MIGRATION.md) for migration steps
3. → Reference [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md) for new patterns

---

## 🔑 Key Concepts

### 1. Tokens
- **Access Token**: Short-lived (60 min), used for API calls
- **Refresh Token**: Long-lived (30 days), used to get new access tokens

### 2. Cookies vs. LocalStorage
- ❌ **LocalStorage**: Accessible to JavaScript (vulnerable to XSS)
- ✅ **HttpOnly Cookies**: Not accessible to JavaScript (secure)

### 3. Workflows
- Healthcare-specific state machines (Outpatient, Inpatient)
- Cached for 24 hours to reduce API load
- Contains status transitions, buckets, permissions

### 4. React Context
- Stores user data (NOT tokens!)
- Provides auth state to all components
- Manages login/logout/refresh

---

## 🎯 Common Use Cases

### Use Case 1: Simple Login Form
```tsx
const { login, isLoading } = useAuth();

const handleLogin = async () => {
  try {
    await login(email, password);
    router.push("/dashboard");
  } catch (error) {
    alert(error.message);
  }
};
```

### Use Case 2: Protected Dashboard
```tsx
const { user, isAuthenticated } = useAuth();

if (!isAuthenticated) {
  return <Redirect to="/login" />;
}

return <div>Welcome, {user.first_name}!</div>;
```

### Use Case 3: Fetch Patient Data
```tsx
import { apiClient } from "@/lib/utils/api-client";

const patients = await apiClient.get("/api/patients");
// Tokens automatically included, refresh handled
```

---

## ⚡ Quick Start (5 Minutes)

### Step 1: Setup (Already Done!)
The `AuthProvider` is already added to your app in `app/providers.tsx`.

### Step 2: Use in a Component
```tsx
import { useAuth } from "@/lib/context/auth-context";

export default function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();

  // Use auth state here!
}
```

### Step 3: Make API Calls
```tsx
import { apiClient } from "@/lib/utils/api-client";

const data = await apiClient.get("/api/endpoint");
```

**That's it! You're ready to go.** 🎉

---

## 📊 Token Lifecycle

```
Login
  ↓
Access Token created (60 min lifespan)
Refresh Token created (30 days lifespan)
  ↓
After 60 minutes...
  ↓
Access Token expires
  ↓
API call fails with 401
  ↓
System automatically calls refresh endpoint
  ↓
New Access Token received
  ↓
Original API call retried
  ↓
Success! User never noticed anything
```

---

## 🎨 Architecture Overview

```
┌─────────────────────────────────────────┐
│         Your Components                  │
│  - Login form                           │
│  - Dashboard                            │
│  - Patient list                         │
│  - etc.                                 │
└─────────────────────────────────────────┘
            ↓ uses
┌─────────────────────────────────────────┐
│      Auth System (This!)                │
│  - useAuth() hook                       │
│  - apiClient                            │
│  - Token management                     │
│  - Workflow caching                     │
└─────────────────────────────────────────┘
            ↓ talks to
┌─────────────────────────────────────────┐
│      Backend API                        │
│  - /login                               │
│  - /auth/refresh                        │
│  - /users/me                            │
│  - Your business endpoints              │
└─────────────────────────────────────────┘
```

---

## 🆚 Old vs. New System

| Feature | Old (Zustand) | New (This System) |
|---------|---------------|-------------------|
| Token Storage | LocalStorage | HttpOnly Cookies |
| XSS Protection | ❌ Vulnerable | ✅ Protected |
| Auto Refresh | ❌ Manual | ✅ Automatic |
| Workflow Cache | ❌ None | ✅ 24-hour cache |
| Type Safety | ⚠️ Partial | ✅ Complete |

---

## 💡 Key Benefits

### For Users
- 🎯 Never get unexpectedly logged out
- ⚡ Faster page loads (cached workflows)
- 🔐 More secure (protected tokens)

### For Developers
- 🧩 Simple API (`useAuth()`, `apiClient`)
- 🛡️ Built-in security (no token management needed)
- 📝 Full TypeScript support
- 🔄 Automatic error handling

### For the Business
- 🏥 HIPAA-friendly security
- 📉 Reduced API load (caching)
- 🐛 Fewer security vulnerabilities
- 📈 Better user retention (smooth UX)

---

## ❓ FAQ

**Q: Do I need to manage tokens manually?**
A: No! The system handles everything automatically.

**Q: What happens if a token expires?**
A: It refreshes automatically. Users never notice.

**Q: Can I still use fetch() for API calls?**
A: You can, but use `apiClient` instead for automatic auth.

**Q: Do I need to clear tokens on logout?**
A: No! Just call `logout()` and it's done.

**Q: How do I access the current user?**
A: Use the `useAuth()` hook: `const { user } = useAuth();`

**Q: Does the backend need to support cookies?**
A: No! Backend only needs to support standard Bearer tokens.

---

## 🎯 Next Steps

Now that you understand the basics:

1. **Want to use it?** → Go to [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md)
2. **Want to understand how it works?** → Go to [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md)
3. **Migrating from old code?** → Go to [04-MIGRATION.md](04-MIGRATION.md)
4. **Backend integration?** → Go to [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md)

Or go back to [README.md](README.md) to see all documentation.

---

**Ready to start coding? Let's go! 🚀**
