"use client";

import { Menu, Home, FileText, BarChart3, Settings } from "lucide-react";

export function DesktopSidebar() {
  return (
    <div className="hidden lg:flex fixed left-0 top-14 bottom-0 w-16 bg-[#1e3a5f] flex-col items-center py-6 gap-6 z-10">
      <button className="w-10 h-10 rounded-lg bg-[#2d5a8c] flex items-center justify-center hover:bg-[#3d6a9c] transition-colors">
        <Menu className="w-5 h-5 text-white" />
      </button>
      <button className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#2d5a8c] transition-colors">
        <Home className="w-5 h-5 text-white/60" />
      </button>
      <button className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#2d5a8c] transition-colors">
        <FileText className="w-5 h-5 text-white/60" />
      </button>
      <button className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#2d5a8c] transition-colors">
        <BarChart3 className="w-5 h-5 text-white/60" />
      </button>
      <button className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#2d5a8c] transition-colors">
        <Settings className="w-5 h-5 text-white/60" />
      </button>
    </div>
  );
}
