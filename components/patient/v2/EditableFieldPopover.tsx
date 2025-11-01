"use client"

import * as React from "react";
import { Pencil } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface EditableFieldPopoverProps {
  children: React.ReactNode;
  title: string;
  label: string;
  value: string;
  fieldType?: "text" | "select" | "date";
  options?: string[];
  onSave: (value: string) => void;
  className?: string;
}

export function EditableFieldPopover({
  children,
  title,
  label,
  value,
  fieldType = "text",
  options = [],
  onSave,
  className = "",
}: EditableFieldPopoverProps) {
  const [isHovered, setIsHovered] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);
  const [editValue, setEditValue] = React.useState(value);

  React.useEffect(() => {
    setEditValue(value);
  }, [value]);

  const handleSave = () => {
    onSave(editValue);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div
          className={`relative inline-flex items-center gap-2 group cursor-pointer ${className}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {children}
          {isHovered && !isOpen && (
            <Pencil className="w-3.5 h-3.5 text-[#13538a] transition-opacity" />
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-[450px] p-4" align="start" side="bottom">
        <div className="space-y-4">
          <h3 className="font-medium">{title}</h3>
          <div className="flex items-center gap-4">
            <Label className="min-w-[110px] text-right text-sm">{label}</Label>
            {fieldType === "select" ? (
              <Select value={editValue} onValueChange={setEditValue}>
                <SelectTrigger className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : fieldType === "date" ? (
              <Input
                type="date"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5]"
              />
            ) : (
              <Input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5]"
              />
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="px-6 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="px-6 rounded-full bg-gradient-to-r from-[#13538a] to-[#3f51b5] hover:from-[#0f4470] hover:to-[#303f9f] text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
            >
              Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
