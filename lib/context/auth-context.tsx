"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { UserSession } from "@/lib/types/auth.types";
import { setStoredPermissions, clearStoredPermissions } from "@/lib/utils/permissions-storage";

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

      if (response.ok) {
        const data = await response.json();

        console.log('Auth Context - checkAuth response:', data);
        console.log('Auth Context - data.user:', data.user?.data);
        console.log('Auth Context - data.user.permissions:', data.user?.data?.permissions);

        // Transform the response to match UserSession structure
        const userSession: UserSession = {
          user: data.user?.data?.user?.id,
          permissions: data.user?.data?.permissions ?? [],
          client: data.user?.data?.client ?? "",
          centers: data.user?.data?.centers ?? [],
          feature_flags: data.user?.data?.feature_flags ?? [],
        };

        console.log('Auth Context - userSession:', userSession);
        console.log('Auth Context - userSession.permissions length:', userSession.permissions.length);

        setUser(userSession);

        // ONLY persist permissions if they exist and are not empty
        if (Array.isArray(data.user?.permissions) && data.user.permissions.length > 0) {
          console.log('Auth Context - Storing permissions:', data.user.permissions);
          setStoredPermissions(data.user.permissions);
        } else {
          console.warn('Auth Context - NOT storing permissions. Received:', data.user?.permissions);
          console.warn('Auth Context - Keeping existing stored permissions');
        }

        // Cache workflows and form fields (same as login)
        if (typeof window !== "undefined") {
          localStorage.setItem(
            "app_config",
            JSON.stringify({
              workflows: data.user?.workflows_enabled,
              verification_fields: data.user?.verification_fields,
              upload_form_fields: data.user?.upload_form_fields,
              feature_flags: data.user?.feature_flags,
              cachedAt: Date.now(),
            })
          );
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

      // Store user session
      const userSession: UserSession = {
        user: result.data.user,
        permissions: result.data.permissions,
        client: result.data.client,
        centers: result.data.centers,
        feature_flags: result.data.feature_flags,
      };

      setUser(userSession);

      // Persist permissions to localStorage (only if not empty)
      if (Array.isArray(userSession.permissions) && userSession.permissions.length > 0) {
        setStoredPermissions(userSession.permissions);
      }

      // Cache workflows and form fields
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "app_config",
          JSON.stringify({
            workflows: result.data.workflows_enabled,
            verification_fields: result.data.verification_fields,
            upload_form_fields: result.data.upload_form_fields,
            feature_flags: result.data.feature_flags,
            cachedAt: Date.now(),
          })
        );
      }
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
