"use client";

import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Menu, Bell, User } from "lucide-react";
import { useState } from "react";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div>
      <nav className="hidden md:block sticky top-0 z-50 bg-primary text-primary-foreground">
        <div className="px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          {/* Left Section - Hamburger and Branding */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-primary-foreground/10 rounded-md transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            </button>
            <div className="flex items-center justify-center w-8 h-8 bg-primary-foreground/10 rounded">
              <span className="text-sm font-bold">K</span>
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold leading-tight">Kalaam</span>
              <span className="text-[10px] text-primary-foreground/70 leading-tight">by docscribe</span>
            </div>
          </div>

          {/* Middle Section - Branch and Search */}
          <div className="flex items-center gap-3 flex-1 max-w-2xl">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground/95 hover:bg-primary-foreground/10 whitespace-nowrap"
            >
              Main Branch
            </Button>
            <div className="flex-1 relative">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-foreground/50"
              >
                <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input
                type="text"
                placeholder="Search patients, prescriptions..."
                className="w-full pl-10 pr-4 py-1.5 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-foreground/20"
              />
            </div>
          </div>

          {/* Right Section - Notifications and User */}
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-primary-foreground/10 rounded-md transition-colors">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[10px] font-semibold bg-red-500 text-white rounded-full">
                1
              </span>
            </button>
            <div className="flex items-center gap-2 pl-3 border-l border-primary-foreground/20">
              <div className="flex items-center justify-center w-8 h-8 bg-primary-foreground/20 rounded-full">
                <span className="text-xs font-semibold">SJ</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-tight">Sarah Johnson</span>
                <span className="text-[10px] text-primary-foreground/70 leading-tight">Care Coordinator</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

    </div>

  );
}
