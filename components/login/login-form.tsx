"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, User, Lock } from "lucide-react"
import Image from "next/image"
import { useAuth } from "@/lib/context/auth-context"
import { getClientLogo } from "@/utils/getClientLogo";
import { toast } from "sonner";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const { login, isLoading } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate required fields
    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }

    if (!password.trim()) {
      toast.error("Password is required");
      return;
    }

    try {
      await login(email, password)
      // console.log('Login form - Login successful, redirecting...')

      // Use window.location for full page reload to ensure auth context reinitializes with cookies
      window.location.href = "/upload-prescription"
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.")
    }
  }

  return (
    <div className="w-full">
      {/* Hospital Logo */}
      <div className="text-center mb-4 lg:mb-6 -translate-y-0 sm:-translate-y-[10px] lg:-translate-y-[15px]">
        <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-white mx-auto mb-2 lg:mb-3 flex items-center justify-center p-2 shadow-md hover:shadow-lg transition-shadow duration-300 rounded-lg">
          <Image
            src={getClientLogo()}
            alt="Hospital Logo"
            width={128}
            height={128}
            className="w-full h-full object-contain"
            unoptimized
          />
        </div>
      </div>

      {/* Welcome Text */}
      <div className="text-center mb-4 lg:mb-6">
        <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Welcome Back</h1>
        <p className="text-xs sm:text-sm lg:text-base text-gray-600">
          Sign in to the coordinator portal to manage patient care
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 lg:space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Email Field */}
        <div>
          <Label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Email *
          </Label>
          <div className="relative">
            <Input
              id="email"
              type="email"
              placeholder="your.email@example.com"
              className="w-full h-10 sm:h-12 pl-10 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <User className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Password Field */}
        <div>
          <Label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1 sm:mb-2">
            Password *
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full h-10 sm:h-12 pl-10 pr-12 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#3f51b5] focus:border-transparent"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Lock className="w-5 h-5 text-gray-400" />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-transparent"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
            </Button>
          </div>
        </div>

        {/* Sign In Button */}
        <Button
          type="submit"
          className="w-full h-10 sm:h-12 bg-[#13538a] hover:bg-[#3f51b5] text-white font-semibold rounded-lg transition-colors"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Signing in...</span>
            </div>
          ) : (
            "SIGN IN SECURELY"
          )}
        </Button>
      </form>

      {/* Security Badge */}
      <div className="flex items-center justify-center gap-2 mt-3 sm:mt-4 lg:mt-6 text-xs sm:text-sm text-gray-500">
        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
        <span>Enterprise-grade security</span>
      </div>
    </div>
  )
}
