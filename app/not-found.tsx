"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FileQuestion, Home, Search } from "lucide-react";
import Link from "next/link";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
              <FileQuestion className="w-12 h-12 text-blue-600" />
            </div>
          </div>

          {/* Error Code */}
          <h1 className="text-6xl md:text-8xl font-bold text-gray-900 mb-4">404</h1>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Page Not Found
          </h2>

          {/* Description */}
          <p className="text-gray-600 mb-2 text-lg">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
          <p className="text-gray-500 text-sm mb-8">
            Don&apos;t worry, let&apos;s get you back on track.
          </p>

          {/* Suggestion Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-8 text-left">
            <div className="flex items-start gap-3">
              <Search className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-amber-900 font-medium mb-1">
                  What you can do:
                </p>
                <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
                  <li>Check the URL for typos</li>
                  <li>Use the navigation menu to find what you need</li>
                  <li>Go back to the home page and start fresh</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button
              onClick={() => router.back()}
              variant="outline"
              className="flex items-center gap-2"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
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

          {/* Quick Links */}
          <div className="pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-4">Quick Links:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Link
                href="/upload-prescription"
                className="text-sm text-[#13538a] hover:underline"
              >
                Upload Prescription
              </Link>
              <span className="text-gray-300">|</span>
              <Link
                href="/dashboard"
                className="text-sm text-[#13538a] hover:underline"
              >
                Dashboard
              </Link>
              <span className="text-gray-300">|</span>
              <Link
                href="/dashboard/settings"
                className="text-sm text-[#13538a] hover:underline"
              >
                Settings
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="mt-8">
            <p className="text-sm text-gray-500">
              Still need help? Contact support at{" "}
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
