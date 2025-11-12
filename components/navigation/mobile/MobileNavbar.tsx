"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAuth } from "@/lib/context/auth-context"

export default function MobileNavbar() {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()
    const router = useRouter()
    const { user, logout } = useAuth()

    // Get user display info
    const userInfo = user?.user
    const firstName = userInfo?.first_name || ""
    const lastName = userInfo?.last_name || ""
    const email = userInfo?.email || ""
    const initials = (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || "U"

    const navItems = [
        {
            href: "#",
            label: "Prescriptions",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 10.5 12 3l9 7.5" />
                    <path d="M5 10v10h14V10" />
                </svg>
            )
        },
        {
            href: "#",
            label: "Tasks",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="8" y="2" width="8" height="4" rx="1" />
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <path d="M9 12h6M9 16h6" />
                </svg>
            )
        },
        {
            href: "#",
            label: "Register",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="9" cy="7" r="4" />
                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <path d="M19 8v6M16 11h6" />
                </svg>
            )
        },
    ]

    const secondaryItems = [
        {
            href: "#",
            label: "Referrals",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
            )
        },
        {
            href: "#",
            label: "Analytics",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 3v18h18" />
                    <rect x="7" y="10" width="3" height="7" />
                    <rect x="12" y="7" width="3" height="10" />
                    <rect x="17" y="12" width="3" height="5" />
                </svg>
            )
        },
    ]

    const bottomItems = [
        {
            href: "#",
            label: "Settings",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24M1 12h6m6 0h6M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24" />
                </svg>
            )
        },
        {
            href: "#",
            label: "Support",
            icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                    <path d="M12 17h.01" />
                </svg>
            )
        },
    ]

    return (
        <>
            {/* Mobile Top Bar */}
            <header className="md:hidden bg-[#1e3a5f] text-white sticky top-0 z-40">
                <div className="flex items-center justify-between px-4 py-1.5">
                    <div className="flex items-center gap-2">
                        <button
                            className="p-1"
                            onClick={() => setOpen(true)}
                            aria-label="Open menu"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="3" y1="12" x2="21" y2="12" />
                                <line x1="3" y1="6" x2="21" y2="6" />
                                <line x1="3" y1="18" x2="21" y2="18" />
                            </svg>
                        </button>
                        <h1 className="text-base font-bold">Kalaam</h1>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{firstName || email}</span>
                        <button
                            className="p-1"
                            aria-label="Logout"
                            onClick={async () => {
                                await logout()
                                window.location.href = "/login"
                            }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <path d="M16 17l5-5-5-5" />
                                <path d="M21 12H9" />
                            </svg>
                        </button>
                    </div>
                </div>
            </header>

            {/* Slide-over sidebar */}
            {open && (
                <>
                    <div
                        className="fixed inset-0 z-[45] bg-black/50 md:hidden"
                        role="presentation"
                        onClick={() => setOpen(false)}
                    />
                    <aside
                        className="fixed left-0 top-0 z-[46] h-full w-64 bg-primary text-primary-foreground border-r border-primary/20 shadow-xl md:hidden flex flex-col"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Mobile menu"
                    >
                        {/* Sidebar Header */}
                        <div className="pt-4 border-primary-foreground/10 bg-primary flex items-center justify-between">
                            <button
                                onClick={() => setOpen(false)}
                                className="p-2 hover:bg-primary-foreground/10 rounded-md transition-colors"
                                aria-label="Close sidebar"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M18 6L6 18M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        {/* Main Navigation */}
                        <nav className="flex-1 p-4 space-y-1">
                            <div className="space-y-1">
                                {navItems.map((item) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                                ? 'bg-primary-foreground/15 text-primary-foreground'
                                                : 'text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground'
                                                }`}
                                        >
                                            {item.icon}
                                            <span className="font-medium">{item.label}</span>
                                        </Link>
                                    )
                                })}
                            </div>

                            {/* Secondary Items */}
                            <div className="pt-4 mt-4 border-t border-primary-foreground/10 space-y-1">
                                {secondaryItems.map((item) => {
                                    const isActive = pathname === item.href
                                    return (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                                ? 'bg-primary-foreground/15 text-primary-foreground'
                                                : 'text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground'
                                                }`}
                                        >
                                            {item.icon}
                                            <span className="font-medium">{item.label}</span>
                                        </Link>
                                    )
                                })}
                            </div>
                        </nav>

                        {/* Bottom Navigation */}
                        <div className="p-4 border-t border-primary-foreground/10 space-y-1">
                            {bottomItems.map((item) => {
                                const isActive = pathname === item.href
                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? 'bg-primary-foreground/15 text-primary-foreground'
                                            : 'text-primary-foreground/80 hover:bg-primary-foreground/10 hover:text-primary-foreground'
                                            }`}
                                    >
                                        {item.icon}
                                        <span className="font-medium">{item.label}</span>
                                    </Link>
                                )
                            })}
                        </div>

                        {/* User Profile */}
                        <div className="p-4 border-t border-primary-foreground/10">
                            <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-primary-foreground/10">
                                <div className="h-10 w-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                                    <span className="text-sm font-semibold text-primary-foreground">{initials}</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate text-primary-foreground">{firstName} {lastName}</p>
                                    <p className="text-xs text-primary-foreground/70 truncate">{email}</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </>
            )}
        </>
    )
}
