/**
 * Permission utility functions for role-based access control
 */

export type Permission = string;

/**
 * Check if user has a specific permission
 */
export function hasPermission(
  userPermissions: Permission[] | undefined,
  requiredPermission: Permission | Permission[]
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  if (Array.isArray(requiredPermission)) {
    // Check if user has ANY of the required permissions
    return requiredPermission.some((perm) => userPermissions.includes(perm));
  }

  return userPermissions.includes(requiredPermission);
}

/**
 * Check if user has all of the specified permissions
 */
export function hasAllPermissions(
  userPermissions: Permission[] | undefined,
  requiredPermissions: Permission[]
): boolean {
  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  return requiredPermissions.every((perm) => userPermissions.includes(perm));
}

/**
 * Filter items based on user permissions
 */
export function filterByPermissions<T extends { permission?: Permission | Permission[] }>(
  items: T[],
  userPermissions: Permission[] | undefined
): T[] {
  return items.filter((item) => {
    // If no permission required, show the item
    if (!item.permission) {
      return true;
    }

    // Check if user has the required permission(s)
    return hasPermission(userPermissions, item.permission);
  });
}
