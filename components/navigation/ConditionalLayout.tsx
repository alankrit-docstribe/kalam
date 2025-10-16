"use client"

import { usePathname } from "next/navigation"
import { ReactNode } from "react"
import Navbar from "./Navbar"
import Sidebar from "./Sidebar"
import LayoutWrapper from "./LayoutWrapper"
import MobileBottomBar from "./mobile/MobileBottomBar"
import MobileNavbar from "./mobile/MobileNavbar"

export default function ConditionalLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname()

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
            <header className="hidden md:block">
                <Navbar />
            </header>

            {/* Mobile Navigation - Draggable Hamburger Menu - Hide on pages with custom headers */}
            {!hasCustomHeader && <MobileNavbar />}

            <div className="flex md:pt-0">
                {/* Always visible sidebar (desktop) - positioned below navbar */}
                <Sidebar />

                {/* PAGE CONTENT - dynamically adjusts based on sidebar state */}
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
