import { LoginForm } from "@/components/login/login-form"
import { Shield, BarChart3, Users, Clock } from "lucide-react"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col lg:flex-row">
      {/* Left Side - Kalam Branding */}
      <div className="flex-1 bg-gradient-to-br from-[#3f51b5] to-[#13538a] p-4 sm:p-6 lg:p-12 flex flex-col justify-center">
        <div className="max-w-md mx-auto lg:mx-0">
          {/* Logo */}
          <div className="mb-4 lg:mb-8 text-center lg:text-left">
            <h1 className="text-xl sm:text-2xl lg:text-4xl font-bold text-white mb-1">Kalaam</h1>
            <h2 className="text-sm sm:text-lg lg:text-2xl text-blue-100 font-semibold mb-2 lg:mb-4">
              Healthcare Coordination Platform
            </h2>
            <p className="text-blue-100 text-xs sm:text-sm lg:text-lg hidden sm:block">
              Best possible care to patient by hand-holding during their entire care journey.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-6">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-xs sm:text-sm mb-1">Deep Clinical Expertise</h3>
                <p className="text-blue-100 text-xs hidden sm:block">Insights powered by clinical knowledge</p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-xs sm:text-sm mb-1">Improve Patient Outcomes</h3>
                <p className="text-blue-100 text-xs hidden sm:block">
                  Identify potential issues early to improve patient outcomes
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3 hidden sm:flex">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-xs sm:text-sm mb-1">Real-time Analytics</h3>
                <p className="text-blue-100 text-xs hidden sm:block">Activate, engage and monitor patients</p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3 hidden sm:flex">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-xs sm:text-sm mb-1">Improve Patient Experience</h3>
                <p className="text-blue-100 text-xs hidden sm:block">Create seamless, personalized care.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 bg-white flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
