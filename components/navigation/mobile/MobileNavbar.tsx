"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export default function MobileNavbar() {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()

    // Draggable trigger (small FAB)
    const btnRef = useRef<HTMLButtonElement | null>(null)
    const [pos, setPos] = useState<{ x: number; y: number }>(() => {
        // Default position - below the header area to avoid overlap
        return { x: 16, y: 120 }
    })

    useEffect(() => {
        const btn = btnRef.current
        if (!btn) return

        let startX = 0
        let startY = 0
        let drag = false

        const onPointerDown = (e: PointerEvent) => {
            drag = true
            startX = e.clientX - pos.x
            startY = e.clientY - pos.y
            btn.setPointerCapture(e.pointerId)
        }
        const onPointerMove = (e: PointerEvent) => {
            if (!drag) return
            setPos({
                x: Math.max(8, Math.min(window.innerWidth - 56 - 8, e.clientX - startX)),
                y: Math.max(8, Math.min(window.innerHeight - 56 - 8, e.clientY - startY)),
            })
        }
        const onPointerUp = (e: PointerEvent) => {
            drag = false
            btn.releasePointerCapture(e.pointerId)
        }

        btn.addEventListener("pointerdown", onPointerDown)
        btn.addEventListener("pointermove", onPointerMove)
        btn.addEventListener("pointerup", onPointerUp)
        return () => {
            btn.removeEventListener("pointerdown", onPointerDown)
            btn.removeEventListener("pointermove", onPointerMove)
            btn.removeEventListener("pointerup", onPointerUp)
        }
    }, [pos.x, pos.y])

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
            {/* Floating draggable hamburger (mobile only) */}
            <button
                ref={btnRef}
                type="button"
                aria-label="Open menu"
                onClick={() => setOpen(true)}
                className="fixed z-40 md:hidden grid place-items-center rounded-full bg-primary text-primary-foreground shadow-lg size-12 hover:scale-105 transition-transform"
                style={{ left: pos.x, top: pos.y }}
            >
                {/* hamburger icon */}
                <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                >
                    <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
            </button>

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
                                    <span className="text-sm font-semibold text-primary-foreground">G</span>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate text-primary-foreground">Gauri</p>
                                    <p className="text-xs text-primary-foreground/70 truncate">gauri@kalaam.com</p>
                                </div>
                            </div>
                        </div>
                    </aside>
                </>
            )}
        </>
    )
}
