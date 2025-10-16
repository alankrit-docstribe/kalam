# Authentication System Documentation

**Complete guide to the Kalaam Frontend authentication system**

---

## 🗺️ Not Sure Where to Start?

**→ [View the Documentation Map](00-DOCUMENTATION_MAP.md)** - Visual guide to all docs with learning paths

---

## 📚 Documentation Overview

This folder contains all documentation for the authentication system. **Read the documents in the order listed below** for the best learning experience.

---

## 📖 Reading Order

### 1️⃣ [Getting Started](01-GETTING_STARTED.md) ⭐ **START HERE**
**What**: Quick introduction and system overview
**Who**: Everyone should read this first
**Time**: 5 minutes

Learn what the authentication system is, why it was built this way, and what you can do with it.

---

### 2️⃣ [Usage Guide](02-USAGE_GUIDE.md) 🔧
**What**: How to use the authentication system in your code
**Who**: Developers integrating authentication
**Time**: 15-20 minutes

Step-by-step guide with code examples for:
- Login/Logout
- Protected routes
- Making authenticated API calls
- Using workflows
- Accessing user data

---

### 3️⃣ [Implementation Details](03-IMPLEMENTATION.md) 🏗️
**What**: Technical architecture and how it works
**Who**: Developers who want to understand the internals
**Time**: 20 minutes

Deep dive into:
- System architecture
- File structure
- Data flow diagrams
- Security features
- Performance optimizations

---

### 4️⃣ [Migration Guide](04-MIGRATION.md) 🔄
**What**: How to migrate from existing Zustand store
**Who**: Developers updating existing code
**Time**: 15 minutes

Learn how to:
- Update components from Zustand to Context
- Change API call patterns
- Update login form
- Handle breaking changes

---

### 5️⃣ [Backend Integration](05-BACKEND_INTEGRATION.md) 🔌
**What**: Backend API endpoints and integration details
**Who**: Backend developers or full-stack developers
**Time**: 15 minutes

Covers:
- Backend endpoint specifications
- Request/response formats
- Token refresh flow
- Error handling

---

## 🎯 Quick Links by Task

### I want to...

**...log in a user**
→ Read [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md#2-using-authentication-in-components) Section 2

**...make an authenticated API call**
→ Read [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md#3-making-api-calls-with-auto-token-refresh) Section 3

**...protect a route**
→ Read [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md#5-protected-routes) Section 5

**...understand how token refresh works**
→ Read [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md#authenticated-request-flow) "Authenticated Request Flow"

**...migrate from Zustand**
→ Read [04-MIGRATION.md](04-MIGRATION.md) entire document

**...understand backend API requirements**
→ Read [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md#backend-endpoints-used) Section "Backend Endpoints Used"

**...troubleshoot an issue**
→ Check [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md#troubleshooting) "Troubleshooting" section

---

## 🗂️ System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (Frontend)                        │
│  - Tokens in httpOnly cookies (JavaScript cannot access)   │
│  - React Context manages user state                         │
│  - Workflows cached in localStorage                         │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│              Next.js API Routes (Middleware)                 │
│  - Reads tokens from cookies                                │
│  - Forwards to backend with Authorization headers           │
│  - Handles token refresh automatically                      │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Backend API                               │
│  - Validates Bearer tokens                                   │
│  - NO COOKIE SUPPORT NEEDED                                 │
│  - Standard REST API                                         │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

- ✅ **Secure Token Storage** - HttpOnly cookies prevent XSS attacks
- ✅ **Automatic Token Refresh** - Seamless 60-minute token renewal
- ✅ **Workflow Caching** - 24-hour localStorage cache reduces load
- ✅ **TypeScript Support** - Full type safety throughout
- ✅ **React Context** - Easy state management
- ✅ **Auto-retry API Calls** - Failed requests retry after token refresh

---

## 📦 What's Included

### React Components & Hooks
- `useAuth()` - Authentication hook
- `useWorkflows()` - Workflow management hook
- `AuthProvider` - Context provider

### API Routes
- `/api/login` - User login
- `/api/auth/refresh` - Token refresh
- `/api/auth/session` - Session validation
- `/api/auth/logout` - User logout

### Utilities
- `apiClient` - HTTP client with auto token refresh
- `workflowCache` - Workflow caching utilities

### TypeScript Types
- Complete type definitions for all API responses
- User, Token, Workflow types

---

## 🚀 Quick Start

### Step 1: Login
```tsx
import { useAuth } from "@/lib/context/auth-context";

const { login } = useAuth();
await login("user@example.com", "password");
```

### Step 2: Access User Data
```tsx
const { user, isAuthenticated } = useAuth();
console.log(user?.user.first_name);
```

### Step 3: Make API Calls
```tsx
import { apiClient } from "@/lib/utils/api-client";

const data = await apiClient.get("/api/patients");
```

**→ See [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md) for complete examples**

---

## 🔐 Security Features

| Feature | Description | Benefit |
|---------|-------------|---------|
| **HttpOnly Cookies** | Tokens inaccessible to JavaScript | Prevents XSS attacks |
| **Token Rotation** | New tokens on refresh | Limits token lifetime |
| **Short-lived Access Tokens** | 60-minute expiration | Reduces compromise risk |
| **Automatic Refresh** | Seamless token renewal | Better UX, maintains security |
| **Secure Flag (Production)** | HTTPS-only cookies | Prevents MITM attacks |

---

## 📁 File Structure

```
kalam_frontend/
├── docs/auth/                        # 📚 YOU ARE HERE
│   ├── README.md                     # This file
│   ├── 01-GETTING_STARTED.md         # Quick start guide
│   ├── 02-USAGE_GUIDE.md             # How to use the system
│   ├── 03-IMPLEMENTATION.md          # Technical details
│   ├── 04-MIGRATION.md               # Migration guide
│   └── 05-BACKEND_INTEGRATION.md     # Backend integration
│
├── app/
│   ├── api/
│   │   ├── login/route.ts            # Login endpoint
│   │   └── auth/
│   │       ├── refresh/route.ts      # Token refresh
│   │       ├── session/route.ts      # Session check
│   │       └── logout/route.ts       # Logout
│   └── providers.tsx                 # AuthProvider wrapper
│
├── lib/
│   ├── context/
│   │   └── auth-context.tsx          # Auth React Context
│   ├── hooks/
│   │   └── use-workflows.ts          # Workflow hook
│   ├── types/
│   │   └── auth.types.ts             # TypeScript types
│   └── utils/
│       ├── api-client.ts             # HTTP client
│       └── workflow-cache.ts         # Cache utilities
│
└── .env.local                        # Environment variables
```

---

## ⚙️ Configuration

Required environment variables in `.env.local`:

```env
# Backend API base URL
NEXT_PUBLIC_APP_URL=https://kalaam.docstribe.com/kalaam/api/v1

# Environment
NODE_ENV=production  # or development
```

---

## 🧪 Testing Checklist

Before deploying:

- [ ] Login with valid credentials
- [ ] Login with invalid credentials shows error
- [ ] User data accessible after login
- [ ] Protected routes redirect when not authenticated
- [ ] API calls include authentication automatically
- [ ] Token refresh works after 60 minutes
- [ ] Logout clears session
- [ ] Session persists on page refresh
- [ ] Workflows load from cache

---

## 📊 Token Lifetimes

| Token Type | Lifetime | Storage |
|------------|----------|---------|
| **Access Token** | 60 minutes | HttpOnly Cookie |
| **Refresh Token** | 30 days | HttpOnly Cookie |
| **Workflow Cache** | 24 hours | localStorage |

---

## 🆘 Troubleshooting

### Common Issues

**Login not working?**
→ Check [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md#troubleshooting) Troubleshooting section

**Token refresh failing?**
→ Check [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md#common-issues--solutions) Common Issues

**Migrations breaking?**
→ Check [04-MIGRATION.md](04-MIGRATION.md#breaking-changes) Breaking Changes

**Backend integration issues?**
→ Check [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md#request-flow-examples) Request Flow Examples

---

## 🎓 Learning Path

### For Frontend Developers
1. Read [01-GETTING_STARTED.md](01-GETTING_STARTED.md)
2. Read [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md)
3. Read [04-MIGRATION.md](04-MIGRATION.md) if migrating
4. Reference [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md) as needed

### For Backend Developers
1. Read [01-GETTING_STARTED.md](01-GETTING_STARTED.md)
2. Read [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md)
3. Reference [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md) for architecture

### For Full-Stack Developers
Read all documents in order: 01 → 02 → 03 → 04 → 05

---

## 💡 Best Practices

1. **Always use `apiClient`** for authenticated requests
2. **Use `useAuth()` hook** instead of direct context access
3. **Check `isAuthenticated`** before rendering protected content
4. **Handle loading states** with `isLoading`
5. **Clear workflow cache** on logout
6. **Use TypeScript types** for type safety

---

## 📞 Support & Questions

- **Documentation Issues**: Check all docs before asking
- **Backend API Questions**: See [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md)
- **Implementation Questions**: See [03-IMPLEMENTATION.md](03-IMPLEMENTATION.md)
- **Usage Questions**: See [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md)

---

## 📅 Version Info

**Implementation Date**: 2025-10-15
**Status**: ✅ Complete and Production Ready
**Backend**: Kalaam API v1
**Frontend**: Next.js 14+ with App Router

---

## 🎯 Next Steps

1. **New to the system?** → Start with [01-GETTING_STARTED.md](01-GETTING_STARTED.md)
2. **Ready to code?** → Go to [02-USAGE_GUIDE.md](02-USAGE_GUIDE.md)
3. **Migrating existing code?** → Read [04-MIGRATION.md](04-MIGRATION.md)
4. **Backend integration?** → Check [05-BACKEND_INTEGRATION.md](05-BACKEND_INTEGRATION.md)

---

**Happy coding! 🚀**
