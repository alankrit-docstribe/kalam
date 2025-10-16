"use client";

import { useAuth } from "@/lib/context/auth-context";
import { hasPermission } from "@/lib/utils/permissions";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string | string[];
  fallbackUrl?: string;
}

/**
 * Component to protect routes based on authentication and permissions
 */
export function ProtectedRoute({
  children,
  requiredPermission,
  fallbackUrl = "/403",
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    // Check if user is authenticated
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    // If no permission required, allow access
    if (!requiredPermission) {
      return;
    }

    // Check if user has required permission
    if (!hasPermission(user?.permissions, requiredPermission)) {
      router.push(fallbackUrl);
    }
  }, [isAuthenticated, isLoading, user, requiredPermission, fallbackUrl, router]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // Don't render children if missing required permission
  if (requiredPermission && !hasPermission(user?.permissions, requiredPermission)) {
    return null;
  }

  return <>{children}</>;
}
