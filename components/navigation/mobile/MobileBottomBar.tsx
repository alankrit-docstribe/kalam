"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { mobileBottomNavigationItems } from "@/lib/navigation-config"
import { usePermissions } from "@/lib/hooks/usePermissions"

export default function MobileBottomBar() {
  const pathname = usePathname()
  const { hasPermission } = usePermissions()

  // Filter items based on user permissions
  const visibleItems = mobileBottomNavigationItems.filter((item) => {
    if (!item.permission) return true
    return hasPermission(item.permission)
  })

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 bg-primary text-primary-foreground border-t border-border md:hidden"
      role="navigation"
      aria-label="Primary"
    >
      {/* safe-area padding */}
      <div className="px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-0.5">
        {visibleItems.map((item) => {
          const active = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.title}
              href={item.href}
              className={`group flex flex-col items-center justify-center gap-0.5 rounded-md px-2 py-1 text-[9px] leading-none ${
                active ? "bg-primary/30" : "hover:bg-primary/20"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-primary-foreground" : "text-primary-foreground/80"
                }`}
              />
              <span className="text-[9px]">{item.title}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
