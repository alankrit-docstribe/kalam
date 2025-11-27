"use client"

import * as React from "react";
import { Pencil, CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { format, parse } from "date-fns";

interface EditableFieldPopoverProps {
  children: React.ReactNode;
  title: string;
  label: string;
  value: string;
  fieldType?: "text" | "select" | "date" | "calendar";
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
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(undefined);

  React.useEffect(() => {
    setEditValue(value);

    // Parse date if fieldType is calendar and value exists
    if (fieldType === "calendar" && value) {
      try {
        // Try parsing different formats
        const formats = ["dd-MMM-yyyy", "dd-MM-yyyy", "yyyy-MM-dd"];
        let parsedDate: Date | undefined;

        for (const fmt of formats) {
          try {
            parsedDate = parse(value, fmt, new Date());
            if (!isNaN(parsedDate.getTime())) {
              break;
            }
          } catch {
            continue;
          }
        }

        setSelectedDate(parsedDate);
      } catch (error) {
        console.error("Failed to parse date:", error);
        setSelectedDate(undefined);
      }
    }
  }, [value, fieldType]);

  const handleSave = () => {
    if (fieldType === "calendar" && selectedDate) {
      // Format date as dd-MMM-yyyy (e.g., 15-Jan-2025)
      const formattedDate = format(selectedDate, "dd-MMM-yyyy");
      onSave(formattedDate);
    } else {
      onSave(editValue);
    }
    setIsOpen(false);
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setEditValue(format(date, "dd-MMM-yyyy"));
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <div
          className={`relative inline-flex items-center gap-1 sm:gap-0 group cursor-pointer ${className}`}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="relative inline-flex items-center sm:group-hover:pr-5 transition-[padding] gap-1">
            {children}
            {/* Show pencil always on mobile (<640px), on hover for desktop */}
            <Pencil className={`sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 w-3 h-3 md:w-3.5 md:h-3.5 text-[#13538a] flex-shrink-0 transition-opacity ${
              isOpen ? "opacity-0" : "opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            }`} />
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="w-[min(calc(100vw-1rem),450px)] p-3 md:p-4 max-h-[min(80vh,600px)] overflow-y-auto"
        align="center"
        side="bottom"
        sideOffset={8}
        avoidCollisions={true}
        collisionPadding={8}
      >
        <div className="space-y-3 md:space-y-4">
          <h3 className="font-medium text-sm md:text-base">{title}</h3>
          {fieldType === "calendar" ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <Label className="text-xs md:text-sm sm:min-w-[110px] sm:text-right font-medium">{label}</Label>
                <div className="flex-1 flex items-center gap-2 border-2 border-[#13538a] rounded-md px-2 md:px-3 py-1.5 md:py-2">
                  <CalendarIcon className="h-3.5 w-3.5 md:h-4 md:w-4 text-[#13538a] flex-shrink-0" />
                  <span className="text-xs md:text-sm">
                    {selectedDate ? format(selectedDate, "dd-MMM-yyyy") : "Select date"}
                  </span>
                </div>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={handleDateSelect}
                className="rounded-md border mx-auto scale-90 sm:scale-100"
              />
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <Label className="text-xs md:text-sm sm:min-w-[110px] sm:text-right font-medium">{label}</Label>
              {fieldType === "select" ? (
                <Select value={editValue} onValueChange={setEditValue}>
                  <SelectTrigger className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5] text-xs md:text-sm h-9 md:h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((option) => (
                      <SelectItem key={option} value={option} className="text-xs md:text-sm">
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
                  className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5] text-xs md:text-sm h-9 md:h-10"
                />
              ) : (
                <Input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 border-2 border-[#13538a] focus:border-[#3f51b5] text-xs md:text-sm h-9 md:h-10"
                />
              )}
            </div>
          )}
          <div className="flex justify-end gap-2 md:gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="px-4 md:px-6 rounded-full shadow-md hover:shadow-lg transition-all text-xs md:text-sm h-9 md:h-10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="px-4 md:px-6 rounded-full bg-gradient-to-r from-[#13538a] to-[#3f51b5] hover:from-[#0f4470] hover:to-[#303f9f] text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 text-xs md:text-sm h-9 md:h-10"
            >
              Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
