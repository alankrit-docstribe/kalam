import { LoginForm } from "@/components/login/login-form"
import { Shield, BarChart3, Users, Clock } from "lucide-react"
import Image from "next/image"

// Use public folder asset paths to avoid module resolution issues
const logos = [
  "/images/Max-Healthcare-Logo.png",
  "/images/medanta-the-medicity-logo.png",
  "/images/Continental_Hospital_Logo-removebg-preview.png",
  "/images/bb6cf962-5a7c-41d6-887c-c958bf7fcfa8_medium-removebg-preview.png",
  "/images/og_image.png",
  "/images/logo.png",
  "/images/paras.png",
];

export default function LoginPage() {


  return (
    <div className="min-h-screen bg-gray-100 flex flex-col lg:flex-row">
      {/* Left Side - Kalam Branding */}
      <div className="lg:w-1/2 bg-[#13538a] py-4 sm:py-6 lg:py-12 pl-6 sm:pl-10 lg:pl-16 pr-4 sm:pr-6 lg:pr-12 flex flex-col justify-between">
        <div className="max-w-md lg:max-w-lg flex-1 flex flex-col justify-center">
          {/* Logo */}
          <div className="mb-6 lg:mb-10 text-left">
            <h1 className="text-[22px] sm:text-[26px] lg:text-[calc(2.5rem+2px)] font-bold text-white mb-1">Kalaam</h1>
            <h2 className="text-[calc(0.875rem+2px)] sm:text-[calc(1.125rem+2px)] lg:text-[calc(1.5rem+2px)] text-blue-100 font-semibold mb-2 lg:mb-4">
              Healthcare Coordination Platform
            </h2>
            <p className="text-blue-100 text-[calc(0.75rem+2px)] sm:text-[calc(0.875rem+2px)] lg:text-[calc(1.125rem+2px)] hidden sm:block">
              Best possible care to patient by hand-holding during their entire care journey.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-8 text-left">
            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-[calc(0.75rem+2px)] sm:text-[calc(0.875rem+2px)] mb-1">Deep Clinical Expertise</h3>
                <p className="text-blue-100 text-[calc(0.75rem+2px)] hidden sm:block">Insights powered by clinical knowledge</p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-[calc(0.75rem+2px)] sm:text-[calc(0.875rem+2px)] mb-1">Improve Patient Outcomes</h3>
                <p className="text-blue-100 text-[calc(0.75rem+2px)] hidden sm:block">
                  Identify potential issues early to improve patient outcomes
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3 hidden sm:flex">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-[calc(0.75rem+2px)] sm:text-[calc(0.875rem+2px)] mb-1">Real-time Analytics</h3>
                <p className="text-blue-100 text-[calc(0.75rem+2px)] hidden sm:block">Activate, engage and monitor patients</p>
              </div>
            </div>

            <div className="flex items-start gap-2 sm:gap-3 hidden sm:flex">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
              </div>
              <div>
                <h3 className="text-white font-semibold text-[calc(0.75rem+2px)] sm:text-[calc(0.875rem+2px)] mb-1">Improve Patient Experience</h3>
                <p className="text-blue-100 text-[calc(0.75rem+2px)] hidden sm:block">Create seamless, personalized care.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sliding Logo Carousel */}
        <div className="overflow-hidden relative lg:-translate-y-[15px]">
          <div className="flex gap-8 animate-slide">
            {/* First set of logos */}
            {logos.map((logo, index) => (
              <div
                key={`logo-1-${index}`}
                className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-white backdrop-blur-sm rounded-lg p-3 sm:p-4 flex items-center justify-center"
              >
                <div className="relative w-full h-full">
                  <Image
                    src={logo}
                    alt={`Hospital ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 5rem, (max-width: 1024px) 6rem, 8rem"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
            {/* Duplicate set for seamless loop */}
            {logos.map((logo, index) => (
              <div
                key={`logo-2-${index}`}
                className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-white backdrop-blur-sm rounded-lg p-3 sm:p-4 flex items-center justify-center"
              >
                <div className="relative w-full h-full">
                  <Image
                    src={logo}
                    alt={`Hospital ${index + 1}`}
                    fill
                    sizes="(max-width: 640px) 5rem, (max-width: 1024px) 6rem, 8rem"
                    unoptimized
                    className="object-contain "
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="lg:w-1/2 bg-white flex items-center justify-center p-4 sm:p-6 lg:p-12">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
