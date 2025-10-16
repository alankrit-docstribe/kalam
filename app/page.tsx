"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";
import LoginPage from "./(public)/login/page";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is authenticated, stay on home page (you can change this to redirect to a specific page if needed)
    // For now, home page will just show login page when not authenticated
    if (!isLoading && !isAuthenticated) {
      // User is not logged in, show login page
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </main>
    );
  }

  if (isAuthenticated) {
    // User is logged in - show a simple authenticated home page
    // You can replace this with your actual home page content
    return (
      <main className="min-h-screen bg-gray-100">
        <div className="max-w-4xl mx-auto p-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome to Kalaam!
              </h1>
              <p className="text-gray-600">
                You are successfully logged in and authenticated.
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900 font-medium mb-2">
                🎉 Secure Authentication Active
              </p>
              <p className="text-sm text-blue-700">
                Your session is protected with httpOnly cookies and enterprise-grade security.
              </p>
            </div>

            <p className="text-gray-500 text-sm">
              Replace this page with your actual application content.
            </p>
          </div>
        </div>
      </main>
    );
  }

  // User is not logged in - show login page
  return (
    <main className="">
      <LoginPage />
    </main>
  );
}
