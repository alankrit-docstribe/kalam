/**
 * Permission Usage Examples
 *
 * This file contains practical examples of how to use the permission system
 * in different scenarios throughout the application.
 */

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { usePermissions } from "@/lib/hooks/usePermissions";
import { hasPermission } from "@/lib/utils/permissions";
import { useAuth } from "@/lib/context/auth-context";
import { Button } from "@/components/ui/button";

// ============================================================================
// Example 1: Protecting an Entire Page
// ============================================================================

export function AnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics_view">
      <div className="p-8">
        <h1>Analytics Dashboard</h1>
        <p>This entire page is protected. Users without analytics_view permission will be redirected to /403.</p>
      </div>
    </ProtectedRoute>
  );
}

// ============================================================================
// Example 2: Protecting with Multiple Permissions (OR logic)
// ============================================================================

export function ReportsOrAnalyticsPage() {
  return (
    <ProtectedRoute requiredPermission={["analytics_view", "reports_view"]}>
      <div className="p-8">
        <h1>Data Insights</h1>
        <p>Users need EITHER analytics_view OR reports_view to access this page.</p>
      </div>
    </ProtectedRoute>
  );
}

// ============================================================================
// Example 3: Conditional Rendering with usePermissions Hook
// ============================================================================

export function DashboardWithSections() {
  const { hasPermission, permissions } = usePermissions();

  return (
    <div className="p-8">
      <h1>Dashboard</h1>

      {/* Always visible */}
      <section>
        <h2>Overview</h2>
        <p>This section is visible to all authenticated users.</p>
      </section>

      {/* Conditionally visible based on permission */}
      {hasPermission("analytics_view") && (
        <section>
          <h2>Analytics</h2>
          <p>Only visible to users with analytics_view permission.</p>
        </section>
      )}

      {hasPermission("reports_view") && (
        <section>
          <h2>Reports</h2>
          <p>Only visible to users with reports_view permission.</p>
        </section>
      )}

      {/* Show debug info */}
      <div className="mt-8 p-4 bg-gray-100 rounded">
        <p className="text-sm">Your permissions: {permissions.join(", ")}</p>
      </div>
    </div>
  );
}

// ============================================================================
// Example 4: Conditional Buttons/Actions
// ============================================================================

export function PatientCard({ patientId }: { patientId: string }) {
  const { hasPermission } = usePermissions();

  return (
    <div className="p-4 border rounded">
      <h3>Patient Information</h3>

      <div className="flex gap-2 mt-4">
        {/* View button - always visible */}
        <Button variant="outline">View Details</Button>

        {/* Edit button - only for users with edit permission */}
        {hasPermission("patients_edit") && (
          <Button>Edit Patient</Button>
        )}

        {/* Delete button - only for users with delete permission */}
        {hasPermission("patients_delete") && (
          <Button variant="destructive">Delete Patient</Button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// Example 5: Checking Multiple Permissions (AND logic)
// ============================================================================

export function AdminPanel() {
  const { hasAllPermissions } = usePermissions();

  // User needs BOTH permissions to see this
  const canAccessAdminPanel = hasAllPermissions([
    "settings_manage",
    "users_manage",
  ]);

  if (!canAccessAdminPanel) {
    return (
      <div className="p-8">
        <p>You don't have sufficient permissions to access the admin panel.</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1>Admin Panel</h1>
      <p>User has both settings_manage AND users_manage permissions.</p>
    </div>
  );
}

// ============================================================================
// Example 6: Using Direct hasPermission Utility
// ============================================================================

export function StatusBadge() {
  const { user } = useAuth();

  return (
    <div className="flex items-center gap-2">
      {hasPermission(user?.permissions, "analytics_view") && (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
          Analytics Access
        </span>
      )}

      {hasPermission(user?.permissions, "reports_view") && (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
          Reports Access
        </span>
      )}
    </div>
  );
}

// ============================================================================
// Example 7: Dynamic Navigation Based on Permissions
// ============================================================================

export function CustomNavigation() {
  const { hasPermission } = usePermissions();

  const navItems = [
    { label: "Home", href: "/", permission: undefined },
    { label: "Patients", href: "/patients", permission: "patients_view" },
    { label: "Analytics", href: "/analytics", permission: "analytics_view" },
    { label: "Settings", href: "/settings", permission: "settings_view" },
  ];

  return (
    <nav className="flex gap-4">
      {navItems.map((item) => {
        // Skip if permission required and user doesn't have it
        if (item.permission && !hasPermission(item.permission)) {
          return null;
        }

        return (
          <a key={item.href} href={item.href} className="text-blue-600 hover:underline">
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}

// ============================================================================
// Example 8: Feature Flags Combined with Permissions
// ============================================================================

export function AdvancedFeature() {
  const { hasPermission } = usePermissions();
  const { user } = useAuth();

  // Check both feature flag AND permission
  const canUseAdvancedFeature =
    user?.feature_flags?.includes("advanced_analytics") &&
    hasPermission("analytics_view");

  if (!canUseAdvancedFeature) {
    return null;
  }

  return (
    <div className="p-4 border-2 border-blue-500 rounded">
      <h3>Advanced Analytics</h3>
      <p>This feature requires both the feature flag AND the permission.</p>
    </div>
  );
}

// ============================================================================
// Example 9: Custom Redirect Based on Permissions
// ============================================================================

export function ConditionalRedirectPage() {
  const { hasPermission } = usePermissions();

  // Custom redirect logic
  if (!hasPermission("reports_view")) {
    return (
      <ProtectedRoute
        requiredPermission="reports_view"
        fallbackUrl="/dashboard" // Custom redirect instead of /403
      >
        <div>Reports Content</div>
      </ProtectedRoute>
    );
  }

  return <div>Reports Content</div>;
}

// ============================================================================
// Example 10: Disable UI Elements Based on Permissions
// ============================================================================

export function FormWithPermissions() {
  const { hasPermission } = usePermissions();

  return (
    <form className="space-y-4">
      <input
        type="text"
        placeholder="Patient Name"
        className="border p-2 rounded"
      />

      <input
        type="email"
        placeholder="Patient Email"
        className="border p-2 rounded"
        disabled={!hasPermission("patients_edit")}
      />

      <Button
        type="submit"
        disabled={!hasPermission("patients_edit")}
      >
        {hasPermission("patients_edit") ? "Save Changes" : "View Only"}
      </Button>

      {!hasPermission("patients_edit") && (
        <p className="text-sm text-gray-500">
          You don't have permission to edit patient information.
        </p>
      )}
    </form>
  );
}

// ============================================================================
// Example 11: Loading State with Permissions
// ============================================================================

export function DashboardWithLoading() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();

  if (!user) {
    return <div>Loading user data...</div>;
  }

  return (
    <div>
      <h1>Dashboard</h1>

      {hasPermission("analytics_view") ? (
        <div>Analytics content loaded</div>
      ) : (
        <div>You don't have access to analytics</div>
      )}
    </div>
  );
}
