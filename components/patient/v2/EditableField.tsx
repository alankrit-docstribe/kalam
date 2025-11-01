"use client"

import * as React from "react";
import { Pencil } from "lucide-react";

interface EditableFieldProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}

export function EditableField({ children, onClick, className = "" }: EditableFieldProps) {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      className={`relative inline-flex items-center gap-2 group cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {children}
      {isHovered && (
        <Pencil className="w-3.5 h-3.5 text-[#13538a] transition-opacity" />
      )}
    </div>
  );
}
