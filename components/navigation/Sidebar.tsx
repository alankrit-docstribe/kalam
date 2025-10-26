"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUI } from "@/stores/ui"
import { useAuth } from "@/lib/context/auth-context"
import { sidebarNavigationItems } from "@/lib/navigation-config"
import { filterByPermissions } from "@/lib/utils/permissions"
import { getStoredPermissions } from "@/lib/utils/permissions-storage"

export default function Sidebar() {
    const pathname = usePathname()
    const { sidebarOpen: isOpen } = useUI()
    const { user, isLoading } = useAuth()
    const effectivePermissions = user?.permissions ?? getStoredPermissions()

    // Debug: Log permissions to console
    console.log('Sidebar - user:', user)
    console.log('Sidebar - effectivePermissions:', effectivePermissions)
    console.log('Sidebar - stored permissions:', getStoredPermissions())

    // Filter navigation items based on user permissions
    const navItems = filterByPermissions(sidebarNavigationItems, effectivePermissions)

    console.log('Sidebar - navItems:', navItems.map(item => item.title))

    // Get user display info
    const userInfo = user?.user
    const firstName = userInfo?.first_name || ""
    const lastName = userInfo?.last_name || ""
    const email = userInfo?.email || ""
    const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || "U"

    // If still loading and no stored permissions, show loading state
    if (isLoading && effectivePermissions.length === 0) {
        return (
            <aside className={`hidden md:flex md:flex-col border-r border-primary/20 bg-primary text-primary-foreground fixed left-0 top-[56px] h-[calc(100vh-56px)] z-[60] transition-all duration-300 overflow-y-auto ${isOpen ? 'w-64 lg:w-72' : 'w-14'}`}>
                <div className="flex items-center justify-center h-full">
                    <div className="text-primary-foreground/70">Loading...</div>
                </div>
            </aside>
        )
    }

    return (
        <>
            {/* Sidebar - visible on md+, fixed to viewport; page content scrolls independently */}
            <aside className={`hidden md:flex md:flex-col border-r border-primary/20 bg-primary text-primary-foreground fixed left-0 top-[56px] h-[calc(100vh-56px)] z-[60] transition-all duration-300 overflow-y-auto ${isOpen ? 'w-64 lg:w-72' : 'w-14'}`}>
                {/* Sidebar Header - Only show when open */}
                {/* Main Navigation */}
                <nav className="flex-1 py-4">
                    <div className={`flex flex-col gap-1 ${isOpen ? 'px-2' : 'px-1'}`}>
                        {navItems.map((item) => {
                            const isActive = pathname === item.href
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.title}
                                    href={item.href}
                                    className={`flex items-center rounded-md transition-colors cursor-pointer ${isOpen
                                        ? 'gap-3 px-3 py-2'
                                        : 'justify-center py-3'
                                        } ${isActive
                                            ? 'bg-primary-foreground/15 text-primary-foreground'
                                            : 'text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground'
                                        }`}
                                    onClick={() => {
                                        console.log('Navigating to:', item.href);
                                    }}
                                    title={isOpen ? undefined : item.title}
                                >
                                    <div className="flex items-center justify-center w-6 h-6 shrink-0">
                                        <Icon size={20} />
                                    </div>
                                    {isOpen && <span className="font-medium whitespace-nowrap">{item.title}</span>}
                                </Link>
                            )
                        })}
                    </div>
                </nav>

                {/* User Profile */}
                <div className={`border-t border-primary-foreground/10 ${isOpen ? 'p-4' : 'p-2'}`}>
                    {isOpen ? (
                        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary-foreground/10">
                            <div className="h-10 w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                                <span className="text-sm font-semibold text-primary-foreground">{initials}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate text-primary-foreground">
                                    {firstName} {lastName}
                                </p>
                                <p className="text-xs text-primary-foreground/70 truncate">{email}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center">
                            <div className="h-8 w-8 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary-foreground">{initials}</span>
                            </div>
                        </div>
                    )}
                </div>
            </aside>
        </>
    )
}
