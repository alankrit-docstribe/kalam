"use client"

import type React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export default function TaskCard({
  name,
  badges,
  phone,
  tasks,
  doctor,
  date,
  timeAgo,
  bookmarked = false,
  onBookmark,
}: {
  name: string
  badges: { text: string }[]
  phone: string
  tasks: string
  doctor: string
  date: string
  timeAgo: string
  bookmarked?: boolean
  onBookmark?: () => void
}) {
  const initials = name.charAt(0).toUpperCase()

  return (
    <Card className="shadow-xs hover:shadow-sm transition-shadow border border-border">
      <CardContent className="p-2">
        <div className="flex flex-col gap-1.5">
          {/* Top row: Status badges and time */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              {badges.map((b, i) => {
                const getBadgeStyle = (text: string) => {
                  const lowerText = text.toLowerCase()
                  if (lowerText.includes('new')) {
                    return 'bg-blue-100 text-blue-700 border-0'
                  }
                  if (lowerText.includes('not worked') || lowerText.includes('not connected')) {
                    return 'bg-red-100 text-red-700 border-0'
                  }
                  if (lowerText.includes('high risk')) {
                    return 'bg-red-100 text-red-700 border-0'
                  }
                  if (lowerText.includes('high') && !lowerText.includes('risk')) {
                    return 'bg-red-100 text-red-700 border-0'
                  }
                  if (lowerText.includes('rising risk')) {
                    return 'bg-orange-100 text-orange-700 border-0'
                  }
                  if (lowerText.includes('medium risk')) {
                    return 'bg-yellow-100 text-yellow-800 border-0'
                  }
                  if (lowerText.includes('low risk')) {
                    return 'bg-green-100 text-green-700 border-0'
                  }
                  if (lowerText.includes('tasks:')) {
                    return 'bg-blue-100 text-blue-700 border-0'
                  }
                  return 'bg-gray-100 text-gray-700 border-0'
                }

                return (
                  <span
                    key={i}
                    className={cn(
                      "px-2 py-0.5 inline-flex items-center rounded-full text-[10px] font-medium",
                      getBadgeStyle(b.text)
                    )}
                  >
                    {b.text}
                  </span>
                )
              })}
            </div>

            {/* Time - parallel to chips */}
            <div className="text-[11px] text-muted-foreground shrink-0">
              {timeAgo}
            </div>
          </div>

          {/* Bottom row: Patient info and action buttons */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              {/* Patient name */}
              <h3 className="font-semibold text-[13px] text-foreground leading-tight">{name}</h3>
              {/* Doctor and Date info */}
              <div className="text-[11px] text-muted-foreground leading-tight">
                {doctor} | {date}
              </div>
            </div>

            {/* Action buttons - parallel to patient info */}
            <div className="flex items-center gap-1.5 shrink-0">
              <IconCall />
              <IconBookmark active={bookmarked} onClick={onBookmark} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function Row({
  icon,
  text,
  className,
}: {
  icon: React.ReactNode
  text: string
  className?: string
}) {
  return (
    <div className={cn("flex items-center gap-1 text-foreground/80", className)}>
      <span className="text-foreground/60">{icon}</span>
      <span className="text-[11px] truncate">{text}</span>
    </div>
  )
}

function IconCall({ size = 20 }: { size?: number }) {
  return (
    <button aria-label="Call" className="rounded-full bg-background hover:bg-muted/50 p-1.5 transition-colors border border-border">
      <svg width={size} height={size} viewBox="0 0 24 24" className="fill-muted-foreground">
        <path d="M6.62 10.79a15.09 15.09 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V21a1 1 0 0 1-1 1C11.85 22 2 12.15 2 1a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z" />
      </svg>
    </button>
  )
}

function IconBookmark({
  active,
  onClick,
}: {
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      aria-label="Bookmark"
      onClick={onClick}
      className={cn(
        "rounded-full p-1.5 transition-colors border",
        active
          ? "bg-primary/10 text-primary border-primary/20"
          : "bg-background border-border text-muted-foreground hover:bg-muted/50",
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  )
}

function IconPhone() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" className="fill-foreground/70">
      <path d="M6.62 10.79a15.09 15.09 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V21a1 1 0 0 1-1 1C11.85 22 2 12.15 2 1a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z" />
    </svg>
  )
}

function IconTasks() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" className="fill-foreground/70">
      <path d="M9 11h11v2H9v-2zm0 4h11v2H9v-2zM9 7h11v2H9V7z" />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" className="fill-foreground/70">
      <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 15H5V9h14v10z" />
    </svg>
  )
}
