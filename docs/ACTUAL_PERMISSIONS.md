# Actual Backend Permissions

## ✅ Your Backend Permissions

Based on your login response, these are the **actual permissions** your backend returns:

```json
"permissions": [
  "analytics_view",
  "patients_view",
  "settings_view",
  "tasks_view",
  "upload_page",
  "users_view"
]
```

## 📋 Permission Mapping

The navigation has been updated to match these exact permissions:

| Permission | Menu Item | Route | Status |
|------------|-----------|-------|--------|
| None | Dashboard | `/dashboard` | ✅ Always visible |
| `patients_view` | Patients | `/dashboard/patients` | ✅ Configured |
| `tasks_view` | Tasks | `/task-management` | ✅ Configured |
| `analytics_view` | Analytics | `/dashboard/analytics` | ✅ Configured |
| `upload_page` | Upload Prescription | `/upload-prescription` | ✅ Configured |
| `users_view` | Users | `/dashboard/users` | ✅ Configured |
| `settings_view` | Settings | `/dashboard/settings` | ✅ Configured |

## 🔧 Navigation Configuration

The sidebar navigation in [lib/navigation-config.ts](../lib/navigation-config.ts) is now configured with your actual permissions:

```typescript
export const sidebarNavigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: Home,
    // No permission required
  },
  {
    title: "Patients",
    href: "/dashboard/patients",
    icon: Users,
    permission: "patients_view", // ✓ From backend
  },
  {
    title: "Tasks",
    href: "/task-management",
    icon: FileText,
    permission: "tasks_view", // ✓ From backend
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart,
    permission: "analytics_view", // ✓ From backend
  },
  {
    title: "Upload Prescription",
    href: "/upload-prescription",
    icon: Upload,
    permission: "upload_page", // ✓ From backend
  },
  {
    title: "Users",
    href: "/dashboard/users",
    icon: Users,
    permission: "users_view", // ✓ From backend
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    permission: "settings_view", // ✓ From backend
  },
];
```

## 🎯 How It Works

### 1. Login Flow
```
User logs in
    ↓
Backend returns permissions array
    ↓
Frontend stores in auth context
    ↓
Sidebar automatically filters menu items
```

### 2. Sidebar Filtering
The sidebar component ([components/navigation/Sidebar.tsx](../components/navigation/Sidebar.tsx)) automatically filters items:

```typescript
import { filterByPermissions } from "@/lib/utils/permissions"

const { user } = useAuth()
const navItems = filterByPermissions(sidebarNavigationItems, user?.permissions)
```

**Result:** Users only see menu items they have permission to access!

## 🧪 Testing

### Test with Your Permissions
1. **Login** with your account
2. **Check sidebar** - You should see all 7 items (if you have all permissions)
3. **Visit** `/permissions-demo` to see interactive demo
4. **Try** accessing a page without permission → Should redirect to 403

### Expected Behavior

If you have **all 6 permissions**, you should see:
- ✅ Dashboard (always visible)
- ✅ Patients
- ✅ Tasks
- ✅ Analytics
- ✅ Upload Prescription
- ✅ Users
- ✅ Settings

If you have **limited permissions** (e.g., only `upload_page` and `tasks_view`):
- ✅ Dashboard (always visible)
- ✅ Tasks (you have `tasks_view`)
- ✅ Upload Prescription (you have `upload_page`)
- ❌ Other items hidden

## 📖 Usage Examples

### Protect a Page
```typescript
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function AnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics_view">
      <div>Analytics content here</div>
    </ProtectedRoute>
  );
}
```

### Conditional Rendering
```typescript
import { usePermissions } from '@/lib/hooks/usePermissions';

function MyComponent() {
  const { hasPermission } = usePermissions();

  return (
    <div>
      {hasPermission('analytics_view') && <AnalyticsWidget />}
      {hasPermission('users_view') && <UserManagement />}
      {hasPermission('tasks_view') && <TaskList />}
    </div>
  );
}
```

### Conditional Button
```typescript
import { usePermissions } from '@/lib/hooks/usePermissions';

function ActionBar() {
  const { hasPermission } = usePermissions();

  return (
    <div className="flex gap-2">
      <Button>View</Button>

      {hasPermission('patients_view') && (
        <Button>View Patient Details</Button>
      )}

      {hasPermission('users_view') && (
        <Button>Manage Users</Button>
      )}
    </div>
  );
}
```

## 🎨 Demo Page

Visit `/permissions-demo` to see:
- ✅ Your current permissions listed
- ✅ Permission matrix (which you have/don't have)
- ✅ Interactive buttons that enable/disable based on permissions
- ✅ Raw permission data from backend

## ⚠️ Important Notes

1. **Permission names are case-sensitive** - Must match backend exactly
2. **Backend must return these permissions** in the login response
3. **Dashboard is always visible** - No permission required
4. **Sidebar filters automatically** - No manual configuration needed
5. **Pages need manual protection** - Use `<ProtectedRoute>` component

## 🔄 If Permissions Change

If your backend adds/removes/renames permissions:

1. **Update** [lib/navigation-config.ts](../lib/navigation-config.ts)
   - Add/remove navigation items
   - Update permission names

2. **Update** page protections
   - Find components using `<ProtectedRoute>`
   - Update `requiredPermission` prop

3. **Test** the changes
   - Login and check sidebar
   - Try accessing protected pages
   - Visit `/permissions-demo`

## 📞 Support

- Quick reference: [README_PERMISSIONS.md](./README_PERMISSIONS.md)
- Full guide: [PERMISSIONS_GUIDE.md](./PERMISSIONS_GUIDE.md)
- Examples: [examples/permission-usage-examples.tsx](./examples/permission-usage-examples.tsx)
