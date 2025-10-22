/**
 * Utilities to persist and retrieve permissions from localStorage (client-side only)
 */

const STORAGE_KEY = "app_permissions_v1";

type StoredPermissions = {
  version: 1;
  permissions: string[];
  updatedAt: number;
};

function isBrowser() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function getStoredPermissions(): string[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoredPermissions>;
    if (Array.isArray(parsed.permissions))
      return parsed.permissions as string[];
    return [];
  } catch {
    return [];
  }
}

export function setStoredPermissions(permissions: string[]) {
  if (!isBrowser()) return;
  try {
    const payload: StoredPermissions = {
      version: 1,
      permissions: Array.isArray(permissions) ? permissions : [],
      updatedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // noop
  }
}

export function clearStoredPermissions() {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}
