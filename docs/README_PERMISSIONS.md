# Permission System Quick Reference

## 🎯 Quick Start

### Check a Permission
```typescript
import { usePermissions } from '@/lib/hooks/usePermissions';

function MyComponent() {
  const { hasPermission } = usePermissions();

  return (
    <div>
      {hasPermission('analytics_view') && <AnalyticsSection />}
    </div>
  );
}
```

### Protect a Page
```typescript
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics_view">
      <div>Your protected content</div>
    </ProtectedRoute>
  );
}
```

### Protect a Button/Action
```typescript
import { usePermissions } from '@/lib/hooks/usePermissions';

function ActionButtons() {
  const { hasPermission } = usePermissions();

  return (
    <>
      <Button>View</Button>
      {hasPermission('patients_edit') && <Button>Edit</Button>}
      {hasPermission('patients_delete') && <Button>Delete</Button>}
    </>
  );
}
```

## 📚 Documentation

- **[PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md)** - Complete guide with all features
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - What was implemented and how
- **[examples/permission-usage-examples.tsx](./examples/permission-usage-examples.tsx)** - 11+ code examples

## 🔑 Available Permissions

| Permission | Page/Feature |
|------------|--------------|
| `patients_view` | Patients list and details |
| `appointments_view` | Appointments management |
| `reports_view` | Reports section |
| `analytics_view` | Analytics dashboard |
| `messages_view` | Messages/communications |
| `prescriptions_upload` | Upload prescriptions |
| `settings_view` | Settings page |

**Note:** Dashboard has no permission requirement (available to all authenticated users)

## 🛠️ Main APIs

### usePermissions Hook
```typescript
const {
  permissions,           // Array of user's permissions
  hasPermission,        // Check one or multiple permissions (OR)
  hasAllPermissions,    // Check multiple permissions (AND)
  hasAnyPermission,     // Check if user has any permissions
} = usePermissions();
```

### ProtectedRoute Component
```typescript
<ProtectedRoute
  requiredPermission="analytics_view"  // or ["perm1", "perm2"]
  fallbackUrl="/403"                   // optional, defaults to /403
>
  {children}
</ProtectedRoute>
```

### Permission Utilities
```typescript
import { hasPermission, hasAllPermissions, filterByPermissions } from '@/lib/utils/permissions';

// Check permission
hasPermission(user?.permissions, 'analytics_view')

// Check multiple (OR)
hasPermission(user?.permissions, ['analytics_view', 'reports_view'])

// Check multiple (AND)
hasAllPermissions(user?.permissions, ['perm1', 'perm2'])

// Filter array by permissions
filterByPermissions(items, user?.permissions)
```

## 🔒 What's Protected

### Automatic Protection
- **Sidebar navigation** - Items filtered by permissions automatically
- **Authenticated routes** - Middleware redirects to login if not authenticated
- **Login page** - Redirects to upload-prescription if already logged in

### Manual Protection Required
- **Page content** - Use `<ProtectedRoute>` component
- **Buttons/actions** - Use `hasPermission()` checks
- **Conditional UI** - Use `hasPermission()` or `usePermissions` hook

## 🚨 Error Pages

- **403 Forbidden** (`/403`) - User lacks required permissions
- **404 Not Found** (automatic) - Page doesn't exist

Both pages:
- Match app theme (blue/indigo colors)
- Show helpful information
- Provide navigation options
- Include support contact

## ✅ Testing Your Implementation

1. **Test logout:**
   - Click logout → should redirect to `/login`
   - Try accessing protected page → should redirect to `/login`

2. **Test login:**
   - Login → should redirect to `/upload-prescription`
   - Check sidebar → should only show items you have permissions for

3. **Test permissions:**
   - Access page without permission → should redirect to `/403`
   - 403 page should show your email and permission count

4. **Test 404:**
   - Visit `/nonexistent-page` → should show 404 page
   - Verify buttons work

## 🔧 Adding Permissions to Your Backend

Your backend login response should include:
```json
{
  "success": true,
  "data": {
    "user": { ... },
    "permissions": [
      "patients_view",
      "appointments_view",
      "prescriptions_upload",
      "analytics_view"
    ],
    ...
  }
}
```

The frontend automatically:
1. Receives permissions from login API
2. Stores them in auth context
3. Uses them for filtering and protection

## 🎨 Customization

### Change Permission Names
Update in:
1. `lib/navigation-config.ts` - Navigation items
2. Your page components - `<ProtectedRoute>` components
3. Backend API - Must match exactly

### Add New Protected Page
```typescript
// 1. Create the page
export default function NewPage() {
  return (
    <ProtectedRoute requiredPermission="new_permission">
      <div>Your content</div>
    </ProtectedRoute>
  );
}

// 2. Add to navigation (if needed)
// In lib/navigation-config.ts
{
  title: "New Page",
  href: "/new-page",
  icon: MyIcon,
  permission: "new_permission",
}
```

### Customize Redirect URLs
```typescript
// Custom 403 redirect
<ProtectedRoute
  requiredPermission="analytics_view"
  fallbackUrl="/dashboard"  // Instead of /403
>
  {children}
</ProtectedRoute>
```

## 🐛 Troubleshooting

**Problem:** Navigation items not showing
- ✅ Check user has permission in login response
- ✅ Check permission name matches exactly (case-sensitive)
- ✅ Check browser console for errors

**Problem:** Redirected to 403 when should have access
- ✅ Check permission in backend login response
- ✅ Verify permission name spelling
- ✅ Check 403 page - it shows your permission count

**Problem:** Logout not working
- ✅ Check browser console for API errors
- ✅ Verify `/api/auth/logout` endpoint is working
- ✅ Check cookies are being cleared

## 📞 Support

- Full documentation: [PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md)
- Examples: [permission-usage-examples.tsx](./examples/permission-usage-examples.tsx)
- Implementation details: [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)
- Auth docs: `docs/auth/` folder
