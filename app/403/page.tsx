"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/context/auth-context";

export default function ForbiddenPage() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center">
              <ShieldAlert className="w-12 h-12 text-red-600" />
            </div>
          </div>

          {/* Error Code */}
          <h1 className="text-6xl md:text-8xl font-bold text-gray-900 mb-4">403</h1>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Access Denied
          </h2>

          {/* Description */}
          <p className="text-gray-600 mb-2 text-lg">
            You don&apos;t have permission to access this page.
          </p>
          <p className="text-gray-500 text-sm mb-8">
            If you believe this is an error, please contact your system administrator.
          </p>

          {/* User Info */}
          {user && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 text-left">
              <p className="text-sm text-blue-900 font-medium mb-1">Current User</p>
              <p className="text-sm text-blue-700">
                {user.user && typeof user.user === "object" && "email" in user.user
                  ? user.user.email
                  : "Unknown User"}
              </p>
              <p className="text-xs text-blue-600 mt-2">
                Your current permissions: {user.permissions?.length || 0} permission(s)
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </Button>
            <Button
              onClick={() => router.push("/upload-prescription")}
              className="flex items-center gap-2 bg-[#13538a] hover:bg-[#3f51b5]"
            >
              <Home className="w-4 h-4" />
              Go to Home
            </Button>
          </div>

          {/* Additional Help */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Need help? Contact support at{" "}
              <a
                href="mailto:support@kalaam.com"
                className="text-[#13538a] hover:underline"
              >
                support@kalaam.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
