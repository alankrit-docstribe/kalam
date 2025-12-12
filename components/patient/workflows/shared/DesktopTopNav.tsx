"use client";

import { Menu, Search, User } from "lucide-react";

export function DesktopTopNav() {
  return (
    <div className="hidden lg:flex fixed top-0 left-0 right-0 bg-[#1e3a5f] shadow-lg z-20 h-14 items-center px-4 justify-between">
      {/* Left: Brand/Logo */}
      <div className="flex items-center gap-3">
        <Menu className="w-5 h-5 text-white" />
        <h1 className="text-white font-bold text-lg">Kalaam</h1>
        <span className="text-white/60 text-xs">by AtomWalk</span>
      </div>

      {/* Center: Search Bar */}
      <div className="flex-1 max-w-2xl mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search patients by name, phone, or UHID..."
            className="w-full pl-10 pr-4 py-2 bg-[#2d5a8c] text-white placeholder-white/60 rounded-md focus:outline-none focus:ring-2 focus:ring-white/20"
          />
        </div>
      </div>

      {/* Right: User Profile */}
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-white font-semibold text-sm">Kshitiz Srivastava</p>
          <p className="text-white/60 text-xs">Admin</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}
