"use client"

import { ReactNode } from "react"

export default function LayoutWrapper({ children }: { children: ReactNode }) {
    return (
        // Keep content layout static; sidebar will overlay instead of shifting content
        <main className="flex-1 min-h-[calc(100vh-56px)] transition-all duration-300 lg:ml-10 lg:mt-4">
            {children}
        </main>
    )
}
