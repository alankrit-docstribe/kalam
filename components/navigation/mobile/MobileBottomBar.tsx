"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { mobileBottomNavigationItems } from "@/lib/navigation-config"
import { usePermissions } from "@/lib/hooks/usePermissions"
import { useAuth } from "@/lib/context/auth-context"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { BarChart, LogOut, User } from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function MobileBottomBar() {
  const pathname = usePathname()
  const router = useRouter()
  const { hasPermission } = usePermissions()
  const { user, logout } = useAuth()
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)

  // Filter items based on user permissions
  const visibleItems = mobileBottomNavigationItems.filter((item) => {
    if (!item.permission) return true
    return hasPermission(item.permission)
  })

  // Get user display name
  const getUserName = (): string => {
    if (!user?.user) return "User"
    const userData = user.user as { first_name?: string; last_name?: string; email?: string }
    if (userData.first_name && userData.last_name) {
      return `${userData.first_name} ${userData.last_name}`
    }
    if (userData.email) return userData.email
    if (userData.first_name) return userData.first_name
    return "User"
  }

  // Get and format user role
  const getUserRole = (): string => {
    if (!user?.user) return "Agent"
    const userData = user.user as { role?: string }
    const role = userData.role || "Agent"
    // Format role: remove underscores and convert to title case
    return role
      .replaceAll('_', ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  const handleLogout = async () => {
    await logout()
    window.location.href = "/login"
  }

  const handleNavigation = (href: string) => {
    setMoreMenuOpen(false)
    router.push(href)
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 bg-primary text-primary-foreground border-t border-border md:hidden"
      role="navigation"
      aria-label="Primary"
    >
      {/* safe-area padding - reduced by 20% */}
      <div className="px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-0.5">
        {visibleItems.map((item) => {
          const active = pathname === item.href
          const Icon = item.icon
          const isMoreButton = item.title === "More"

          // If it's the More button, render a Sheet trigger instead of Link
          if (isMoreButton) {
            return (
              <Sheet key={item.title} open={moreMenuOpen} onOpenChange={setMoreMenuOpen}>
                <SheetTrigger asChild>
                  <button
                    className={`group flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[8px] leading-tight flex-1 ${moreMenuOpen ? "bg-primary/30" : "hover:bg-primary/20"
                      }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${moreMenuOpen ? "text-primary-foreground" : "text-primary-foreground/80"
                        }`}
                    />
                    <span className="text-[8px] font-medium">{item.title}</span>
                  </button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-auto rounded-t-2xl">
                  <SheetHeader>
                    <SheetTitle>More Options</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 space-y-1">
                    {/* User Info */}
                    <div className="px-4 py-3 bg-muted rounded-lg mb-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
                          <User className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">{getUserName()}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {getUserRole()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Separator className="my-2" />

                    {/* Analytics - only show if user has permission */}
                    {hasPermission("analytics_view") && (
                      <button
                        onClick={() => handleNavigation("/dashboard/analytics")}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-muted transition-colors"
                      >
                        <BarChart className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium">Analytics</span>
                      </button>
                    )}

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                    >
                      <LogOut className="h-5 w-5" />
                      <span className="text-sm font-medium">Logout</span>
                    </button>
                  </div>
                </SheetContent>
              </Sheet>
            )
          }

          // Regular navigation links
          return (
            <Link
              key={item.title}
              href={item.href}
              className={`group flex flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[8px] leading-tight flex-1 ${active ? "bg-primary/30" : "hover:bg-primary/20"
                }`}
            >
              <Icon
                className={`h-5 w-5 ${active ? "text-primary-foreground" : "text-primary-foreground/80"
                  }`}
              />
              <span className="text-[8px] font-medium">{item.title}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
