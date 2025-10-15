"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMemo } from "react"
import type { JSX } from "react/jsx-runtime" // Import JSX to fix the undeclared variable error

type Item = {
  href: string
  label: string
  icon: (active: boolean) => JSX.Element
}

function IconHome(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 10v10h14V10" />
    </svg>
  )
}

function IconUsers(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function IconClipboard(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M9 12h6M9 16h6" />
    </svg>
  )
}

function IconChart(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 3v18h18" />
      <rect x="7" y="10" width="3" height="7" />
      <rect x="12" y="7" width="3" height="10" />
      <rect x="17" y="12" width="3" height="5" />
    </svg>
  )
}

function IconPersonPlus(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="9" cy="7" r="4" />
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <path d="M19 8v6M16 11h6" />
    </svg>
  )
}

function IconAnalytics(active: boolean) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`h-4 w-4 ${active ? "text-primary-foreground" : "text-primary-foreground/80"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  )
}

export default function MobileBottomBar() {
  const pathname = usePathname()
  const items: Item[] = useMemo(
    () => [
      { href: "#", label: "Prescriptions", icon: IconHome },
      { href: "#", label: "Tasks", icon: IconClipboard },
      { href: "#", label: "Register", icon: IconPersonPlus },
      { href: "#", label: "Analytics", icon: IconAnalytics },
    ],
    [],
  )

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 bg-primary text-primary-foreground border-t border-border md:hidden"
      role="navigation"
      aria-label="Primary"
    >
      {/* safe-area padding */}
      <div className="px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] flex items-center justify-between gap-0.5">
        {items.map((item) => {
          const active = pathname === item.href // using '#' placeholders
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`group flex flex-col items-center justify-center gap-0.5 rounded-md px-2 py-1 text-[9px] leading-none ${active ? "bg-primary/30" : "hover:bg-primary/20"
                }`}
            >
              {item.icon(active)}
              <span className="text-[9px]">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
