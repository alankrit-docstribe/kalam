"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";

export type ChipItem = {
  label: string;
  value: string;
  count?: number;
  active?: boolean;
};

export function ChipRow({
  title,
  items,
  onSelect,
  className,
}: {
  title: string;
  items: ChipItem[];
  onSelect?: (value: string) => void;
  className?: string;
}) {
  const activeValue = React.useMemo(
    () => items.find((item) => item.active)?.value ?? "",
    [items]
  );

  return (
    <div
      className={cn("flex flex-col gap-1.5", className)}
      role="group"
      aria-label={title}
    >
      <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider px-1 select-none">
        {title}
      </div>
      <div className="relative">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-1 pr-8">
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
                  <Badge
                    variant={item.active ? "secondary" : "outline"}
                    className={cn("px-1.5 py-0 text-[11px]")}
                  >
                    {item.count}
                  </Badge>
                )}
              </span>
            </button>
          ))}
        </div>
        <div className="absolute right-0 top-0 bottom-0 flex items-center justify-center bg-gradient-to-l from-background via-background/80 to-transparent pl-12 pr-2 pointer-events-none">
          <ChevronRight className="h-5 w-5 text-foreground" />
        </div>
      </div>
    </div>
  );
}

export default ChipRow;
