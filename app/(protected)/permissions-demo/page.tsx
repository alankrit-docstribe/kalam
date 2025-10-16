"use client";

import { useAuth } from "@/lib/context/auth-context";
import { usePermissions } from "@/lib/hooks/usePermissions";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Shield } from "lucide-react";

/**
 * Demo page to showcase the permission system
 * Visit /permissions-demo to see this page
 */
export default function PermissionsDemoPage() {
  const { user } = useAuth();
  const { permissions, hasPermission, hasAnyPermission } = usePermissions();

  // Define all available permissions in the system (matching actual backend)
  const allPermissions = [
    { name: "analytics_view", description: "View analytics dashboard" },
    { name: "patients_view", description: "View patients list and details" },
    { name: "settings_view", description: "Access settings" },
    { name: "tasks_view", description: "View and manage tasks" },
    { name: "upload_page", description: "Upload prescriptions" },
    { name: "users_view", description: "View and manage users" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Permissions Demo</h1>
              <p className="text-gray-600">
                View your current permissions and test the permission system
              </p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Current User</h2>
          <div className="space-y-2">
            <p className="text-gray-700">
              <span className="font-semibold">Email:</span>{" "}
              {user?.user && typeof user.user === "object" && "email" in user.user
                ? user.user.email
                : "Not available"}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Total Permissions:</span>{" "}
              {permissions.length}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">Has Any Permission:</span>{" "}
              {hasAnyPermission ? "Yes" : "No"}
            </p>
          </div>
        </div>

        {/* Your Permissions */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Your Active Permissions
          </h2>
          {permissions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {permissions.map((perm) => (
                <span
                  key={perm}
                  className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium"
                >
                  {perm}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No permissions assigned</p>
          )}
        </div>

        {/* Permission Check Matrix */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Permission Check Matrix
          </h2>
          <p className="text-gray-600 mb-6">
            This table shows which permissions you have access to:
          </p>
          <div className="space-y-3">
            {allPermissions.map((perm) => {
              const hasAccess = hasPermission(perm.name);
              return (
                <div
                  key={perm.name}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    hasAccess
                      ? "bg-green-50 border-green-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {hasAccess ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <XCircle className="w-6 h-6 text-gray-400" />
                    )}
                    <div>
                      <p
                        className={`font-semibold ${
                          hasAccess ? "text-green-900" : "text-gray-700"
                        }`}
                      >
                        {perm.name}
                      </p>
                      <p
                        className={`text-sm ${
                          hasAccess ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        {perm.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      hasAccess
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {hasAccess ? "Granted" : "Denied"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interactive Demo */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Interactive Permission Demo
          </h2>
          <p className="text-gray-600 mb-6">
            These buttons are enabled/disabled based on your permissions:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Patients */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Patients</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("patients_view")}
                >
                  View Patients
                </Button>
                {!hasPermission("patients_view") && (
                  <p className="text-xs text-red-600">
                    Requires: patients_view
                  </p>
                )}
              </div>
            </div>

            {/* Analytics */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Analytics</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("analytics_view")}
                >
                  View Analytics
                </Button>
                {!hasPermission("analytics_view") && (
                  <p className="text-xs text-red-600">
                    Requires: analytics_view
                  </p>
                )}
              </div>
            </div>

            {/* Tasks */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Tasks</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("tasks_view")}
                >
                  View Tasks
                </Button>
                {!hasPermission("tasks_view") && (
                  <p className="text-xs text-red-600">
                    Requires: tasks_view
                  </p>
                )}
              </div>
            </div>

            {/* Upload */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Upload</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("upload_page")}
                >
                  Upload Prescription
                </Button>
                {!hasPermission("upload_page") && (
                  <p className="text-xs text-red-600">
                    Requires: upload_page
                  </p>
                )}
              </div>
            </div>

            {/* Users */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Users</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("users_view")}
                >
                  View Users
                </Button>
                {!hasPermission("users_view") && (
                  <p className="text-xs text-red-600">
                    Requires: users_view
                  </p>
                )}
              </div>
            </div>

            {/* Settings */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">Settings</h3>
              <div className="space-y-2">
                <Button
                  className="w-full"
                  disabled={!hasPermission("settings_view")}
                >
                  View Settings
                </Button>
                {!hasPermission("settings_view") && (
                  <p className="text-xs text-red-600">
                    Requires: settings_view
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Raw Data */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Raw Permission Data
          </h2>
          <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
            {JSON.stringify(
              {
                permissions: permissions,
                userEmail:
                  user?.user && typeof user.user === "object" && "email" in user.user
                    ? user.user.email
                    : "N/A",
                totalPermissions: permissions.length,
              },
              null,
              2
            )}
          </pre>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>This is a demo page to test the permission system.</p>
          <p className="mt-2">
            For documentation, see{" "}
            <code className="bg-gray-200 px-2 py-1 rounded">
              docs/README_PERMISSIONS.md
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
