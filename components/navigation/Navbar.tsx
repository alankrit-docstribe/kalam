"use client";

import { useAuth } from "@/lib/context/auth-context";
import { Button } from "@/components/ui/button";
import { useUI } from "@/stores/ui"
import { useRouter } from "next/navigation";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useState, useEffect, useRef } from "react";
import { usePatientSearch } from "@/hook/usePatientSearch";
import { Loader2 } from "lucide-react";

export default function Navbar() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const { sidebarOpen, setSidebarOpen } = useUI()

  // Get user display info
  const userInfo = user?.user

  const firstName = userInfo?.first_name || ""
  const lastName = userInfo?.last_name || ""
  const email = userInfo?.email || ""
  const role = userInfo?.role || "User"
  // Format role: remove underscores and convert to title case
  const formattedRole = role
    .replace(/_/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
  const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || "U"
  // Patient search state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { results, loading, search, clearResults } = usePatientSearch();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Trigger search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      search({ q: debouncedQuery, page: 1, page_size: 5 });
      setShowResults(true);
    } else {
      clearResults();
      setShowResults(false);
    }
  }, [debouncedQuery, search, clearResults]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePatientClick = (patientId: string) => {
    router.push(`/patient/${patientId}`);
    setSearchQuery("");
    setShowResults(false);
    clearResults();
  };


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

          <div className="flex-1 relative" ref={searchRef}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-foreground/50 z-10"
            >
              <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
            </svg>
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-primary-foreground/50 z-10" />
            )}
            <input
              type="text"
              placeholder="Search patients by name, phone, or UHID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.length >= 2 && setShowResults(true)}
              className="w-full pl-10 pr-4 py-1.5 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/50 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-foreground/20"
            />

            {/* Search Results Dropdown */}
            {showResults && searchQuery.length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-96 overflow-y-auto z-50">
                {loading && (
                  <div className="p-4 text-center text-gray-500">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                    <p className="text-sm">Searching...</p>
                  </div>
                )}

                {!loading && results.length === 0 && (
                  <div className="p-4 text-center text-gray-500">
                    <p className="text-sm">No patients found for &quot;{searchQuery}&quot;</p>
                  </div>
                )}

                {!loading && results.length > 0 && (
                  <div className="py-2">
                    {results.map((patient) => (
                      <button
                        key={patient.patient_id}
                        onClick={() => handlePatientClick(patient.patient_id)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              {patient.phi.name || "Unknown"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              UHID: {patient.uhid} • Phone: {patient.phi.mobile || "N/A"}
                            </p>
                          </div>
                          <div className="text-right">
                            {patient.is_verified && (
                              <span className="text-xs text-green-600 font-medium">✓ Verified</span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                    <div className="px-4 py-2 text-xs text-center text-gray-500 border-t border-gray-200 dark:border-gray-700">
                      Showing top {results.length} results
                    </div>
                  </div>
                )}
              </div>
            )}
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
              <span className="text-[10px] text-primary-foreground/70 leading-tight">{formattedRole}</span>
            </div>

            {/* Logout Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await logout();
                window.location.href = "/login";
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
