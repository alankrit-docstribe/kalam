"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

type Item = { label: string; value: string; icon?: React.ReactNode }

export default function SegmentedControl({
  items,
  defaultValue,
  onChange,
  className,
  size = "sm", // "xs" | "sm" | "md"
}: {
  items: { label: string; value: string; icon?: React.ReactNode }[]
  defaultValue?: string
  onChange?: (value: string) => void
  className?: string
  size?: "xs" | "sm" | "md"
}) {
  const [value, setValue] = React.useState(defaultValue ?? items[0]?.value)
  const handleSelect = (v: string) => {
    setValue(v)
    onChange?.(v)
  }

  // container padding
  const containerSize = size === "xs" ? "p-0" : size === "sm" ? "p-1" : "p-1.5"

  // button sizes
  const buttonSize =
    size === "xs" ? "h-8 text-xs px-3" : size === "sm" ? "h-10 text-sm px-6" : "h-12 text-base px-8"

  return (
    <div
      role="tablist"
      aria-label="View switcher"
      className={cn(
        "inline-flex items-center gap-1 bg-muted/50 backdrop-blur-sm rounded-lg border border-border shadow-sm",
        containerSize,
        className
      )}
    >
      {items.map((item) => {
        const active = value === item.value
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => handleSelect(item.value)}
            className={cn(
              "relative rounded-md transition-all duration-200 whitespace-nowrap font-medium flex items-center gap-2",
              buttonSize,
              active
                ? "bg-primary text-primary-foreground shadow-md scale-[1.02]"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
            )}
          >
            {item.icon && <span className="w-4 h-4">{item.icon}</span>}
            <span>{item.label}</span>
            {active && (
              <span className="absolute inset-0 rounded-md ring-2 ring-primary/30 pointer-events-none" />
            )}
          </button>
        )
      })}
    </div>
  )
}
