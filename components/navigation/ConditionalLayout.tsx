"use client"

import { usePathname } from "next/navigation"
import { ReactNode } from "react"
import Navbar from "./Navbar"
import Sidebar from "./Sidebar"
import LayoutWrapper from "./LayoutWrapper"
import MobileBottomBar from "./mobile/MobileBottomBar"
import MobileNavbar from "./mobile/MobileNavbar"
import { useUI } from "@/stores/ui"

export default function ConditionalLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const { sidebarOpen, setSidebarOpen } = useUI()

    // Routes that should NOT show navigation (public routes)
    const publicRoutes = ["/", "/login"]
    const isPublicRoute = publicRoutes.includes(pathname)

    // Routes that have their own custom header (task management)
    const customHeaderRoutes = ["/task-management"]
    const hasCustomHeader = customHeaderRoutes.includes(pathname)

    // If it's a public route, render children without navigation
    if (isPublicRoute) {
        return <>{children}</>
    }

    // Otherwise, render with full navigation
    return (
        <>
            {/* Desktop Navbar */}
            <Navbar />

            {/* Spacer to offset the fixed navbar height (desktop only) */}
            <div aria-hidden className="hidden md:block h-[56px]" />

            {/* Mobile Navigation - Draggable Hamburger Menu - Hide on pages with custom headers */}
            {!hasCustomHeader && <MobileNavbar />}

            {/* Fixed sidebar (md+); page content should not shift */}
            <Sidebar />

            {/* Desktop overlay when sidebar is open (covers content, sits below sidebar) */}
            {sidebarOpen && (
                <div
                    className="hidden md:block fixed left-0 top-[56px] h-[calc(100vh-56px)] w-full bg-black/40 z-50"
                    role="presentation"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* PAGE CONTENT: no left margin; sidebar overlays on top. Only enforce desktop min-height accounting for fixed navbar. */}
            <div className={`transition-all duration-300 bg-background md:min-h-[calc(100vh-56px)]`}>
                <LayoutWrapper>
                    {children}
                </LayoutWrapper>
            </div>

            {/* Mobile Bottom Navbar */}
            <footer className="md:hidden fixed bottom-0 left-0 w-full z-50">
                <MobileBottomBar />
            </footer>
        </>
    )
}
