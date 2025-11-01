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
  const getUserName = () => {
    if (!user?.user) return "User"
    const userData = user.user as Record<string, unknown>
    if (typeof userData.first_name === 'string' && typeof userData.last_name === 'string') {
      return `${userData.first_name} ${userData.last_name}`
    }
    if (typeof userData.first_name === 'string') return userData.first_name
    if (typeof userData.email === 'string') return userData.email
    return "User"
  }

  const handleLogout = async () => {
    await logout()
    router.push("/login")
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
      {/* safe-area padding with increased size */}
      <div className="px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-1">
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
                    className={`group flex flex-col items-center justify-center gap-1 rounded-lg px-3 py-2 text-[10px] leading-tight flex-1 ${
                      moreMenuOpen ? "bg-primary/30" : "hover:bg-primary/20"
                    }`}
                  >
                    <Icon
                      className={`h-6 w-6 ${
                        moreMenuOpen ? "text-primary-foreground" : "text-primary-foreground/80"
                      }`}
                    />
                    <span className="text-[10px] font-medium">{item.title}</span>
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
                            {(user?.user as Record<string, unknown>)?.role as string || "Agent"}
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
              className={`group flex flex-col items-center justify-center gap-1 rounded-lg px-3 py-2 text-[10px] leading-tight flex-1 ${
                active ? "bg-primary/30" : "hover:bg-primary/20"
              }`}
            >
              <Icon
                className={`h-6 w-6 ${
                  active ? "text-primary-foreground" : "text-primary-foreground/80"
                }`}
              />
              <span className="text-[10px] font-medium">{item.title}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
