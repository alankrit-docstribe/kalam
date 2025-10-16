# Permissions and Access Control Guide

This guide explains how to use the permission-based access control system in the application.

## Overview

The application now includes a comprehensive permission-based access control system that:
- Filters navigation items based on user permissions
- Protects routes from unauthorized access
- Shows appropriate error pages (403, 404)
- Integrates with the authentication system

## Components

### 1. Permission Utilities (`lib/utils/permissions.ts`)

Helper functions for checking and filtering permissions:

```typescript
import { hasPermission, hasAllPermissions, filterByPermissions } from '@/lib/utils/permissions';

// Check if user has a single permission
const canView = hasPermission(user?.permissions, 'analytics_view');

// Check if user has any of multiple permissions
const canViewEither = hasPermission(user?.permissions, ['analytics_view', 'reports_view']);

// Check if user has all permissions
const hasAll = hasAllPermissions(user?.permissions, ['analytics_view', 'reports_view']);

// Filter array of items by permissions
const visibleItems = filterByPermissions(items, user?.permissions);
```

### 2. ProtectedRoute Component (`components/auth/ProtectedRoute.tsx`)

Use this component to protect entire pages or sections:

```typescript
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics_view">
      <div>
        {/* Your protected content here */}
        <h1>Analytics Dashboard</h1>
      </div>
    </ProtectedRoute>
  );
}
```

#### Props:
- `requiredPermission` (optional): Permission(s) required to view the content
- `fallbackUrl` (optional): URL to redirect to if permission denied (default: `/403`)
- `children`: The content to protect

### 3. Navigation Configuration (`lib/navigation-config.ts`)

Navigation items now support permission requirements:

```typescript
export const sidebarNavigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
    // No permission required - visible to all authenticated users
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart,
    permission: "analytics_view", // Only visible if user has this permission
  },
];
```

The Sidebar component automatically filters items based on user permissions.

## Permission Names

Current permissions used in the application:

- `patients_view` - View patients list and details
- `appointments_view` - View appointments
- `reports_view` - View reports
- `analytics_view` - View analytics dashboard
- `messages_view` - View messages
- `prescriptions_upload` - Upload prescriptions
- `settings_view` - Access settings

**Note:** These permission names should match the permissions returned by your backend API in the login response.

## Usage Examples

### Protecting a Page

```typescript
// app/dashboard/analytics/page.tsx
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics_view">
      <div className="p-8">
        <h1>Analytics Dashboard</h1>
        {/* Your analytics content */}
      </div>
    </ProtectedRoute>
  );
}
```

### Protecting with Multiple Permissions (OR logic)

```typescript
<ProtectedRoute requiredPermission={["analytics_view", "reports_view"]}>
  {/* User needs either analytics_view OR reports_view */}
</ProtectedRoute>
```

### Conditional Rendering Based on Permissions

```typescript
import { useAuth } from '@/lib/context/auth-context';
import { hasPermission } from '@/lib/utils/permissions';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1>Dashboard</h1>

      {hasPermission(user?.permissions, 'analytics_view') && (
        <div>
          <h2>Analytics Section</h2>
          {/* Analytics content */}
        </div>
      )}

      {hasPermission(user?.permissions, 'reports_view') && (
        <div>
          <h2>Reports Section</h2>
          {/* Reports content */}
        </div>
      )}
    </div>
  );
}
```

### Protecting Action Buttons

```typescript
import { useAuth } from '@/lib/context/auth-context';
import { hasPermission } from '@/lib/utils/permissions';
import { Button } from '@/components/ui/button';

export default function PatientCard() {
  const { user } = useAuth();

  return (
    <div>
      <h3>Patient Name</h3>

      {hasPermission(user?.permissions, 'patients_edit') && (
        <Button>Edit Patient</Button>
      )}

      {hasPermission(user?.permissions, 'patients_delete') && (
        <Button variant="destructive">Delete Patient</Button>
      )}
    </div>
  );
}
```

## Error Pages

### 403 Forbidden
Shown when a user tries to access a page they don't have permission for.
- Shows user's current email and permission count
- Provides options to go back or return home
- Located at: `/403`

### 404 Not Found
Shown when a user tries to access a page that doesn't exist.
- Provides helpful suggestions
- Shows quick links to common pages
- Located at: `/not-found` (automatically shown by Next.js)

## Backend Integration

The permissions come from the login API response:

```typescript
// Response from /api/login
{
  "success": true,
  "data": {
    "user": { ... },
    "permissions": [
      "patients_view",
      "appointments_view",
      "prescriptions_upload",
      // ... more permissions
    ],
    "client": "...",
    "feature_flags": [ ... ]
  }
}
```

Make sure your backend returns the correct permissions array for each user based on their role.

## Middleware Protection (Future Enhancement)

You can also protect routes at the middleware level by checking permissions in `middleware.ts`:

```typescript
// Example (not yet implemented)
export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value;

  if (request.nextUrl.pathname.startsWith("/dashboard/analytics")) {
    // Check if user has analytics_view permission
    // Redirect to /403 if not authorized
  }

  return res;
}
```

## Best Practices

1. **Always check permissions on both frontend and backend** - Frontend checks improve UX, but backend checks ensure security
2. **Use descriptive permission names** - Make it clear what each permission allows
3. **Keep permission checks consistent** - Use the same permission name for related features
4. **Provide helpful error messages** - The 403 page shows what permissions the user has
5. **Test with different user roles** - Ensure each role sees only what they should

## Troubleshooting

**Q: Navigation items aren't showing up**
- Check that the user has the required permission in their `permissions` array
- Verify the permission name matches exactly (case-sensitive)
- Check the browser console for any errors

**Q: User is redirected to 403 when they should have access**
- Verify the backend is returning the correct permissions in the login response
- Check that the permission name in your code matches the backend permission name
- Look at the 403 page - it shows the user's permission count

**Q: How do I add a new permission?**
1. Add the permission to your backend authorization system
2. Update the navigation config or page protection to use the new permission
3. Test with a user that has the new permission
