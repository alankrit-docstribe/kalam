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
    <div className={cn("w-full bg-white px-4 py-2.5", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              "h-9 rounded-full border border-gray-300 bg-white px-4 text-xs font-semibold shadow-sm capitalize",
              "hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/30",
              "flex items-center gap-2 transition-all"
            )}
            aria-label={ariaLabel}
          >
            <span className="truncate">{activeChip?.label}</span>
            {typeof activeChip?.count === "number" && (
              <span className="text-gray-700 font-semibold">
                {activeChip.count}
              </span>
            )}
            <ChevronDown className="h-4 w-4 text-gray-600 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[280px]">
          {chips.map((chip) => (
            <DropdownMenuItem
              key={chip.value}
              onClick={() => handleSelect(chip.value)}
              className={cn(
                "cursor-pointer capitalize font-semibold flex items-center justify-between",
                active === chip.value && "bg-blue-50 text-blue-700"
              )}
            >
              <span className="flex-1">{chip.label}</span>
              {typeof chip.count === "number" && (
                <span className="text-xs text-gray-500 ml-2">({chip.count})</span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
