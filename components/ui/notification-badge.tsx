import React from "react";
import { cn } from "@/lib/utils";

interface NotificationBadgeProps {
  count: number;
  color?: "blue" | "red" | "green" | "yellow" | "purple" | "orange";
  size?: "sm" | "md" | "lg";
  maxCount?: number;
  animate?: boolean;
  className?: string;
}

export function NotificationBadge({
  count,
  color = "red",
  size = "sm",
  maxCount = 99,
  animate = false,
  className,
}: Readonly<NotificationBadgeProps>) {
  if (count <= 0) return null;

  const displayCount = count > maxCount ? `${maxCount}+` : count.toString();

  const colorStyles = {
    red: "bg-red-500 text-white border-red-600",
    blue: "bg-blue-500 text-white border-blue-600",
    green: "bg-green-500 text-white border-green-600",
    yellow: "bg-yellow-500 text-white border-yellow-600",
    purple: "bg-purple-500 text-white border-purple-600",
    orange: "bg-orange-500 text-white border-orange-600",
  };

  const sizeStyles = {
    sm: "min-w-[16px] h-4 text-[9px] px-1",
    md: "min-w-[20px] h-5 text-[10px] px-1.5",
    lg: "min-w-[24px] h-6 text-xs px-2",
  };

  return (
    <span
      className={cn(
        "absolute -top-1 -right-1 flex items-center justify-center rounded-full font-bold border-2 border-white shadow-md",
        colorStyles[color],
        sizeStyles[size],
        animate && "animate-pulse",
        className
      )}
      style={{
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(0, 0, 0, 0.15)",
      }}
    >
      {displayCount}
    </span>
  );
}
