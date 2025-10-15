"use client"

import { useUI } from "@/stores/ui"
import { ReactNode } from "react"

export default function LayoutWrapper({ children }: { children: ReactNode }) {
    const { sidebarOpen } = useUI()

    return (
        <main className={`flex-1 p-4 transition-all duration-300 ${sidebarOpen ? 'md:ml-64 lg:ml-72' : 'md:ml-14'}`}>
            {children}
        </main>
    )
}
