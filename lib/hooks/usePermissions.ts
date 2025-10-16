/**
 * Custom hook for permission checking
 * Provides convenient access to permission utilities with current user context
 */

import { useAuth } from "@/lib/context/auth-context";
import { hasPermission, hasAllPermissions } from "@/lib/utils/permissions";
import { useMemo } from "react";

export function usePermissions() {
  const { user } = useAuth();
  const userPermissions = user?.permissions;

  // Memoize permission check functions to avoid recreating on every render
  const checkPermission = useMemo(
    () => (permission: string | string[]) => {
      return hasPermission(userPermissions, permission);
    },
    [userPermissions]
  );

  const checkAllPermissions = useMemo(
    () => (permissions: string[]) => {
      return hasAllPermissions(userPermissions, permissions);
    },
    [userPermissions]
  );

  return {
    /** Array of user's permissions */
    permissions: userPermissions || [],

    /** Check if user has a specific permission or any of multiple permissions */
    hasPermission: checkPermission,

    /** Check if user has all of the specified permissions */
    hasAllPermissions: checkAllPermissions,

    /** Check if user has any permissions at all */
    hasAnyPermission: (userPermissions?.length || 0) > 0,
  };
}
