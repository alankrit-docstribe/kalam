"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { UserSession } from "@/lib/types/auth.types";
import { setStoredPermissions, clearStoredPermissions } from "@/lib/utils/permissions-storage";
import { refreshBucketsFromAPI, clearBucketsFromDB } from "@/lib/utils/buckets-db";

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user zis authenticated on mount
  useEffect(() => {
    checkAuth();
    // If user not yet set but we have stored permissions, keep them available for consumers
    // We'll only hydrate permissions when user session arrives; this ensures ProtectedRoute/usePermissions have a fallback.
  }, []);

  const checkAuth = async () => {
    try {
      // Check if user has valid session by calling a session endpoint

      console.log('Auth Context - Calling /api/auth/me');
      const response = await fetch("/api/auth/me");
      console.log('Auth Context - Response status:', response.status, response.ok);

      if (!response.ok) {
        console.log('Auth Context - Not authenticated, response not ok');
        setIsLoading(false);
        return;
      }

      if (response.ok) {
        const result = await response.json();

        console.log('Auth Context - checkAuth response:', result);
        console.log('Auth Context - result.success:', result.success);
        console.log('Auth Context - result.data:', result.data);
        console.log('Auth Context - result.data?.user:', result.data?.user);

        // New structure: data contains user, permissions, config_data, workflows directly
        if (result.success && result.data?.user) {
          const { user, permissions = [], config_data, workflows = [] } = result.data;

          const configData = config_data ?? null;
          const featureFlags = Array.isArray(result.data.feature_flags)
            ? result.data.feature_flags
            : Object.entries(configData?.feature_flags ?? {})
                .filter(([, value]) => value === true)
                .map(([key]) => key);

          console.log('[checkAuth] Extracted workflows:', workflows);
          console.log('[checkAuth] Workflows details:', JSON.stringify(workflows, null, 2));

          const verificationFields = configData?.verification_fields ?? null;
          const uploadFormFields = configData?.upload_form_fields ?? null;
          const client = configData?.client ?? "";
          const centers = result.data.centers ?? [];

          const userSession: UserSession = {
            user,
            permissions,
            client,
            centers,
            feature_flags: featureFlags,
            workflows,
            verification_fields: verificationFields,
            upload_form_fields: uploadFormFields,
          };

          console.log('Auth Context - userSession:', userSession);
          console.log('Auth Context - userSession.workflows:', userSession.workflows);
          console.log('Auth Context - userSession.permissions length:', userSession.permissions.length);

          setUser(userSession);

          if (Array.isArray(permissions) && permissions.length > 0) {
            console.log('Auth Context - Storing permissions:', permissions);
            setStoredPermissions(permissions);
          } else {
            console.warn('Auth Context - NOT storing permissions. Received:', permissions);
            console.warn('Auth Context - Keeping existing stored permissions');
          }

          if (typeof window !== "undefined") {
            localStorage.setItem(
              "app_config",
              JSON.stringify({
                workflows,
                verification_fields: verificationFields,
                upload_form_fields: uploadFormFields,
                feature_flags: featureFlags,
                client,
                centers,
                config_data: configData,
                cachedAt: Date.now(),
              })
            );
          }

          // Refresh workflow buckets from API to ensure latest data
          // Run in background, don't block auth check
          refreshBucketsFromAPI().catch((err) => {
            console.warn("Failed to refresh buckets on auth check:", err);
          });
        }
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Login failed");
      }

      const result = await response.json();

      

      const loginData = result.data ?? {};
      console.log("login data", loginData)
      const permissions = Array.isArray(loginData.permissions)
        ? loginData.permissions
        : [];
      const configData = loginData.config_data ?? null;
      const featureFlags = Array.isArray(loginData.feature_flags)
        ? loginData.feature_flags
        : Object.entries(configData?.feature_flags ?? {})
            .filter(([, value]) => value === true)
            .map(([key]) => key);
      const workflows =
        loginData.workflows ?? loginData.workflows_enabled ?? [];
      console.log("workflows", workflows);
      console.log("workflows details:", JSON.stringify(workflows, null, 2));
      const verificationFields =
        configData?.verification_fields ?? null;
      const uploadFormFields =
        configData?.upload_form_fields ?? null;
      const client = loginData.client ?? configData?.client ?? "";
      const centers = loginData.centers ?? [];

      const userSession: UserSession = {
        user: loginData.user,
        permissions,
        client,
        centers,
        feature_flags: featureFlags,
        workflows,
        verification_fields: verificationFields,
        upload_form_fields: uploadFormFields,
      };

      console.log('Auth Context - Setting user session after login:', userSession);
      console.log('Auth Context - User data:', userSession.user);

      setUser(userSession);

      if (Array.isArray(permissions) && permissions.length > 0) {
        setStoredPermissions(permissions);
      }

      if (typeof window !== "undefined") {
        localStorage.setItem(
          "app_config",
          JSON.stringify({
            workflows,
            verification_fields: verificationFields,
            upload_form_fields: uploadFormFields,
            feature_flags: featureFlags,
            client,
            centers,
            config_data: configData,
            cachedAt: Date.now(),
          })
        );
      }

      // Refresh workflow buckets from API and update IndexedDB on every login
      // This ensures users always have the latest bucket configuration
      await refreshBucketsFromAPI();
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to clear cookies
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      // Clear user state
      setUser(null);

      // Clear cached config
      if (typeof window !== "undefined") {
        localStorage.removeItem("app_config");
      }

      // Clear stored permissions
      clearStoredPermissions();

      // Clear workflow buckets from IndexedDB to ensure fresh data on next login
      await clearBucketsFromDB();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const refreshSession = async () => {
    try {
      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        // Session refreshed successfully
        await checkAuth();
      } else {
        // Refresh failed, logout user
        await logout();
      }
    } catch (error) {
      console.error("Session refresh failed:", error);
      await logout();
    }
  };

  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
