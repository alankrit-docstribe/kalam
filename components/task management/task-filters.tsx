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

type Category = { label: string; count: number; value: string }
type Status = { label: string; value: string }

export default function TaskFilters({
  categories,
  statuses,
  defaultStatus,
  defaultCategory,
  onStatusChange,
  onCategoryChange,
  className,
}: {
  categories: Category[]
  statuses: Status[]
  defaultStatus?: string
  defaultCategory?: string
  onStatusChange?: (value: string) => void
  onCategoryChange?: (value: string) => void
  className?: string
}) {
  const [status, setStatus] = React.useState(defaultStatus ?? statuses[0]?.value)
  const [category, setCategory] = React.useState(defaultCategory ?? categories[0]?.value)

  const handleCategory = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value)
    onCategoryChange?.(e.target.value)
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatus(e.target.value)
    onStatusChange?.(e.target.value)
  }

  return (
    <div
      className={cn(
        "w-full bg-background supports-[backdrop-filter]:backdrop-blur",
        "px-3 py-2 border-b z-20",
        className,
      )}
    >
      {/* Both dropdowns side by side */}
      <div className="flex items-center gap-2 overflow-x-auto">
        {/* Category dropdown */}
        <div className="flex-1 min-w-0">
          <label className="block text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider mb-1">
            Task category
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "h-8 w-full rounded-lg border-2 border-primary/20 bg-background/50 px-3 text-[12px] font-bold shadow-sm capitalize",
                  "hover:border-primary/30 hover:bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/30",
                  "flex items-center justify-between transition-all min-w-0"
                )}
              >
                <span className="truncate">{categories.find(c => c.value === category)?.label}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0 ml-1" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
              {categories.map((c) => (
                <DropdownMenuItem
                  key={c.value}
                  onClick={() => handleCategory({ target: { value: c.value } } as any)}
                  className={cn(
                    "cursor-pointer capitalize font-semibold",
                    category === c.value && "bg-primary/10 text-primary"
                  )}
                >
                  <span className="flex-1">{c.label}</span>
                  <span className="text-xs text-muted-foreground">({c.count})</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Status dropdown */}
        <div className="flex-1 min-w-0">
          <label className="block text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider mb-1">
            Task status
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "h-8 w-full rounded-lg border-2 border-primary/20 bg-background/50 px-3 text-[12px] font-bold shadow-sm capitalize",
                  "hover:border-primary/30 hover:bg-background/80 focus:outline-none focus:ring-2 focus:ring-primary/30",
                  "flex items-center justify-between transition-all min-w-0"
                )}
              >
                <span className="truncate">{statuses.find(s => s.value === status)?.label}</span>
                <ChevronDown className="h-4 w-4 shrink-0 ml-1" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
              {statuses.map((s) => (
                <DropdownMenuItem
                  key={s.value}
                  onClick={() => handleStatusChange({ target: { value: s.value } } as any)}
                  className={cn(
                    "cursor-pointer capitalize font-semibold",
                    status === s.value && "bg-primary/10 text-primary"
                  )}
                >
                  {s.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
