"use client";

import { useAuth } from "@/lib/context/auth-context";
import { Button } from "@/components/ui/button";
import { useUI } from "@/stores/ui"
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const { sidebarOpen, setSidebarOpen } = useUI()

  // Get user display info
  const userInfo = user?.user

  // Debug logging
  console.log('Navbar - Full user object:', user)
  console.log('Navbar - userInfo:', userInfo)

  const firstName = userInfo?.first_name || ""
  const lastName = userInfo?.last_name || ""
  const email = userInfo?.email || ""
  const role = userInfo?.role || "User"
  const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || "U"

  console.log('Navbar - Extracted values:', { firstName, lastName, email, role, initials })


  return (
    <nav className="hidden md:block fixed inset-x-0 top-0 z-50 w-full bg-primary text-primary-foreground border-b border-primary/20 min-h-[56px]">
      <div className="px-2 lg:px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Left Section - Sidebar Toggle and Branding */}
        <div className="flex items-center gap-6">
          {/* Sidebar toggle button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center justify-center p-1 hover:bg-primary-foreground/10 rounded-md transition-colors"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <path d="M14 10l-3 2 3 2" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <path d="M6 10l3 2-3 2" />
              </svg>
            )}
          </button>
          <div className="flex flex-col">
            <span className="text-base font-semibold leading-tight">Kalaam</span>
            <span className="text-[10px] text-primary-foreground/70 leading-tight">by docscribe</span>
          </div>
        </div>

        {/* Middle Section - Branch and Search */}
        <div className="flex items-center gap-3 flex-1 max-w-2xl">
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary-foreground/95 hover:bg-primary-foreground/10 whitespace-nowrap"
              >
                Center Name
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-1">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Center 1</DropdownMenuItem>
              <DropdownMenuItem>Center 2</DropdownMenuItem>
              <DropdownMenuItem>Center 3</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> */}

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
          {/* <button className="relative p-2 hover:bg-primary-foreground/10 rounded-md transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="absolute top-1 right-1 flex items-center justify-center w-4 h-4 text-[10px] font-semibold bg-red-500 text-white rounded-full">
              1
            </span>
          </button> */}
          <div className="flex items-center gap-2 pl-3 border-l border-primary-foreground/20">
            <div className="flex items-center justify-center w-8 h-8 bg-primary-foreground/20 rounded-full">
              <span className="text-xs font-semibold">{initials}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-tight">{firstName} {lastName}</span>
              <span className="text-[10px] text-primary-foreground/70 leading-tight capitalize">{role}</span>
            </div>

            {/* Logout Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await logout();
                router.push("/login");
              }}
              className="ml-2 text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground p-2"
              title="Logout"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16,17 21,12 16,7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
