# Migration Guide: From Zustand Store to Auth Context

## Overview

This guide shows how to migrate from the existing Zustand auth store to the new Context-based authentication system with httpOnly cookies.

---

## Key Differences

| Feature | Old (Zustand) | New (Context) |
|---------|--------------|---------------|
| **Token Storage** | LocalStorage/Memory | HttpOnly Cookies |
| **Security** | Vulnerable to XSS | XSS-Protected |
| **Auto Refresh** | Manual | Automatic |
| **State Management** | Zustand Store | React Context |
| **Workflow Cache** | Not implemented | 24-hour cache |

---

## Migration Steps

### Step 1: Update Login Form

**Old Version** (using Zustand):
```tsx
import { useAuthStore } from "@/stores/authStore"

const login = useAuthStore((state) => state.login)
const success = await login(username, password)
```

**New Version** (using Context):
```tsx
import { useAuth } from "@/lib/context/auth-context"

const { login } = useAuth()
await login(username, password) // Now uses email instead of username
```

### Step 2: Update Component Usage

**Old:**
```tsx
import { useAuthStore } from "@/stores/authStore"

const user = useAuthStore((state) => state.user)
const isLoading = useAuthStore((state) => state.isLoading)
const logout = useAuthStore((state) => state.logout)
```

**New:**
```tsx
import { useAuth } from "@/lib/context/auth-context"

const { user, isLoading, isAuthenticated, logout } = useAuth()
```

### Step 3: Update API Calls

**Old:**
```tsx
const token = useAuthStore((state) => state.token)
fetch('/api/patients', {
  headers: {
    Authorization: `Bearer ${token}`
  }
})
```

**New:**
```tsx
import { apiClient } from "@/lib/utils/api-client"

// Tokens automatically included via cookies
const data = await apiClient.get('/api/patients')
```

---

## Updated Login Form

Here's the updated `login-form.tsx` component:

```tsx
"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, User, Lock } from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/lib/context/auth-context" // NEW
import { getClientLogo } from "@/utils/getClientLogo"

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState("") // Changed from username
  const [password, setPassword] = useState("")

  const { login, isLoading } = useAuth() // NEW
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      await login(email, password) // NEW - throws on error
      router.push("/dashboard")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.")
    }
  }

  return (
    <div className="w-full">
      {/* Hospital Logo */}
      <div className="text-center mb-4 lg:mb-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 bg-white mx-auto mb-2 lg:mb-3 flex items-center justify-center p-2 shadow-md hover:shadow-lg transition-shadow duration-300 rounded-lg">
          <Image
            src={getClientLogo()}
            alt="Hospital Logo"
            width={112}
            height={112}
            className="w-full h-full object-contain"
            unoptimized
          />
        </div>
      </div>

      {/* Welcome Text */}
      <div className="text-center mb-4 lg:mb-6">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Welcome Back</h1>
        <p className="text-xs sm:text-sm lg:text-base text-gray-600">
          Sign in to the coordinator portal to manage patient care
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 lg:space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Email Field - Changed from username */}
        <div>
          <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Email *
          </Label>
          <div className="relative">
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              className="w-full h-10 sm:h-12 pl-10 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <User className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Password Field */}
        <div>
          <Label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Password *
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full h-10 sm:h-12 pl-10 pr-12 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Lock className="w-5 h-5 text-gray-400" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
            </Button>
          </div>
        </div>

        {/* Sign In Button */}
        <Button
          type="submit"
          className="w-full h-10 sm:h-12 bg-[#13538a] hover:bg-[#3f51b5] text-white font-semibold rounded-lg transition-colors"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Signing in...</span>
            </div>
          ) : (
            "SIGN IN SECURELY"
          )}
        </Button>
      </form>

      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 mt-3 sm:mt-4 lg:mt-6 text-xs sm:text-sm text-gray-500">
        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
        <span>Enterprise-grade security</span>
      </div>
    </div>
  )
}
```

---

## What Changed

### 1. Import Statement
```diff
- import { useAuthStore } from "@/stores/authStore"
+ import { useAuth } from "@/lib/context/auth-context"
```

### 2. Hook Usage
```diff
- const login = useAuthStore((state) => state.login)
+ const { login, isLoading } = useAuth()
```

### 3. State Variables
```diff
- const [isLoading, setIsLoading] = useState(false)
- const [username, setUsername] = useState("")
+ const [email, setEmail] = useState("") // Changed from username
+ // isLoading now comes from useAuth()
```

### 4. Login Logic
```diff
- const success = await login(username, password)
- if (success) {
-   router.push("/dashboard")
- } else {
-   setError("Invalid credentials")
- }
+ await login(email, password) // Throws on error
+ router.push("/dashboard")
```

### 5. Error Handling
```diff
- setError("Invalid credentials")
+ setError(err instanceof Error ? err.message : "Login failed")
```

### 6. Input Field
```diff
- <Input id="username" type="text" placeholder="kartikey" />
+ <Input id="email" type="email" placeholder="user@example.com" />
```

---

## Breaking Changes

### 1. Authentication Method
- **Old**: Username + Password
- **New**: Email + Password

If your backend requires username, you can modify the login API route to accept both.

### 2. Return Value
- **Old**: `login()` returns boolean (`true`/`false`)
- **New**: `login()` returns Promise, throws error on failure

### 3. Token Access
- **Old**: Token accessible via `useAuthStore((state) => state.token)`
- **New**: Token in httpOnly cookie (not accessible to JavaScript)

---

## Gradual Migration Strategy

You can migrate gradually by keeping both systems:

### Phase 1: Add New System
1. ✅ Keep existing Zustand store
2. ✅ Add new Auth Context
3. ✅ Update one component to test

### Phase 2: Migrate Components
1. Update login form
2. Update dashboard
3. Update protected routes
4. Update API calls

### Phase 3: Remove Old System
1. Delete Zustand auth store
2. Remove old imports
3. Clean up unused code

---

## Testing Checklist

After migration:

- [ ] Login works with email/password
- [ ] Error messages display correctly
- [ ] Loading state shows during login
- [ ] Redirect to dashboard after login
- [ ] User data accessible in components
- [ ] Logout clears session
- [ ] Token refresh works automatically
- [ ] Protected routes redirect to login
- [ ] Workflows load from cache

---

## Rollback Plan

If issues occur, you can rollback:

1. Keep both systems running
2. Switch components back to Zustand
3. Remove AuthProvider from providers.tsx
4. Debug issues with new system
5. Migrate again when ready

---

## Support

**New System Files:**
- Context: `lib/context/auth-context.tsx`
- Types: `lib/types/auth.types.ts`
- API Client: `lib/utils/api-client.ts`
- Workflows: `lib/hooks/use-workflows.ts`

**Documentation:**
- Usage Guide: `lib/AUTH_USAGE.md`
- Implementation: `IMPLEMENTATION_SUMMARY.md`

---

## Next Steps

1. Test the new login form
2. Update other components using auth
3. Remove Zustand auth store when ready
4. Update tests to use new auth system
