"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export type ChipItem = {
    label: string
    value: string
    count?: number
    active?: boolean
}

export function ChipRow({
    title,
    items,
    onSelect,
    className,
}: {
    title: string
    items: ChipItem[]
    onSelect?: (value: string) => void
    className?: string
}) {
    const activeValue = React.useMemo(
        () => items.find((item) => item.active)?.value ?? "",
        [items]
    )

    const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const value = event.target.value
        if (value) {
            onSelect?.(value)
        }
    }

    return (
        <div className={cn("flex flex-col gap-1.5", className)} role="group" aria-label={title}>
            <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider px-1 select-none">
                {title}
            </div>
            <div className="md:hidden px-1">
                <div className="relative">
                    <select
                        aria-label={`${title} selector`}
                        className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                        value={activeValue || ""}
                        onChange={handleSelectChange}
                    >
                        <option value="" disabled>
                            {`Select ${title}`}
                        </option>
                        {items.map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                                {typeof item.count === "number" ? ` (${item.count})` : ""}
                            </option>
                        ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground">
                        ▾
                    </span>
                </div>
            </div>
            <div className="hidden md:flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-1">
                {items.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        onClick={() => onSelect?.(item.value)}
                        className={cn(
                            "px-3 py-1.5 text-[13px] font-medium whitespace-nowrap rounded border transition-colors",
                            item.active
                                ? "bg-primary text-white border-primary"
                                : "text-foreground bg-background border-border hover:bg-muted/50"
                        )}
                        aria-pressed={item.active}
                    >
                        <span className="inline-flex items-center gap-1.5">
                            <span>{item.label}</span>
                            {typeof item.count === "number" && (
                                <Badge variant={item.active ? "secondary" : "outline"} className={cn("px-1.5 py-0 text-[11px]")}>
                                    {item.count}
                                </Badge>
                            )}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    )
}

export default ChipRow
