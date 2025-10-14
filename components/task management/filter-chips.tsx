"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ChevronDown } from "lucide-react"

type Chip = {
  label: string
  value: string
  count?: number
  variant?: "default" | "primary"
  sticky?: boolean
}

export default function FilterChips({
  chips,
  onSelect,
  ariaLabel,
  className,
  showNewLabel,
  newCount,
}: {
  chips: Chip[]
  onSelect?: (value: string) => void
  ariaLabel?: string
  className?: string
  showNewLabel?: boolean
  newCount?: number
}) {
  const [active, setActive] = React.useState<string>(chips[0]?.value)
  const handleSelect = (v: string) => {
    setActive(v)
    onSelect?.(v)
  }

  const activeChip = chips.find(c => c.value === active)

  return (
    <div className={cn("w-full bg-background px-3 py-2 overflow-x-hidden", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "h-8 w-full max-w-full rounded-lg border-2 border-primary/20 bg-background/50 px-3 text-[11px] font-bold shadow-sm capitalize",
              "hover:border-primary/30 hover:bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/30",
              "flex items-center justify-between transition-all"
            )}
            aria-label={ariaLabel}
          >
            <span className="truncate flex items-center gap-2 min-w-0">
              <span className="truncate">{activeChip?.label}</span>
              {typeof activeChip?.count === "number" && (
                <span className="inline-flex items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 min-w-[24px] shrink-0">
                  {activeChip.count}
                </span>
              )}
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[280px]">
          {chips.map((chip) => (
            <DropdownMenuItem
              key={chip.value}
              onClick={() => handleSelect(chip.value)}
              className={cn(
                "cursor-pointer capitalize font-semibold flex items-center justify-between",
                active === chip.value && "bg-primary/10 text-primary"
              )}
            >
              <span className="flex-1">{chip.label}</span>
              {typeof chip.count === "number" && (
                <span className="text-xs text-muted-foreground ml-2">({chip.count})</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
