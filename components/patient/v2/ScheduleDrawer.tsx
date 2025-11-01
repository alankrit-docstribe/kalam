"use client"

import { useState } from "react";
import { Calendar as CalendarIcon, Clock, ArrowLeft } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ScheduleDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
}

export function ScheduleDrawer({ open, onClose, taskTitle, onBack }: ScheduleDrawerProps) {
  const [date, setDate] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [time, setTime] = useState("09:00 AM");
  const [schedulingType, setSchedulingType] = useState("simple");
  const [sessions, setSessions] = useState("25");
  const [gap, setGap] = useState("1");
  const [skipDays, setSkipDays] = useState<string[]>(["Sun", "Sat"]);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Generate time slots for every 30 minutes
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour >= 12 ? "PM" : "AM";
        const minuteStr = minute.toString().padStart(2, "0");
        slots.push(`${hour12}:${minuteStr} ${ampm}`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const toggleDay = (day: string) => {
    setSkipDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSchedule = () => {
    console.log({
      date,
      time,
      schedulingType,
      sessions,
      gap,
      skipDays,
    });
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto p-0 max-w-full">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="bg-[#13538a] text-white px-4 md:px-6 py-4 md:py-5">
            <div className="flex items-start gap-3">
              {onBack && (
                <button
                  onClick={onBack}
                  className="mt-0.5 p-1 hover:bg-white/10 rounded transition-colors"
                  aria-label="Go back"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <h2 className="text-base md:text-lg">Schedule Task</h2>
                <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Date and Time - Side by Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              {/* Start Date */}
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">Start Date</Label>
                <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left h-10 border-slate-300"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 text-slate-500" />
                      <span className="text-sm">{date ? date.toLocaleDateString() : "Select date"}</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Select Date</DialogTitle>
                    </DialogHeader>
                    <div className="flex justify-center py-4">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(newDate) => {
                          setDate(newDate);
                          setCalendarOpen(false);
                        }}
                        initialFocus
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Time Selector */}
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">Time</Label>
                <Select value={time} onValueChange={setTime}>
                  <SelectTrigger className="w-full h-10 border-slate-300">
                    <Clock className="mr-2 h-4 w-4 text-slate-500" />
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Scheduling Type */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">Scheduling Type</Label>
              <RadioGroup value={schedulingType} onValueChange={setSchedulingType}>
                <div className="flex items-center gap-6">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="simple" id="simple" className="border-[#13538a] text-[#13538a]" />
                    <Label htmlFor="simple" className="cursor-pointer text-sm">
                      Simple Scheduling
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="weekly" id="weekly" className="border-[#13538a] text-[#13538a]" />
                    <Label htmlFor="weekly" className="cursor-pointer text-sm">
                      Weekly Pattern
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {/* Number of Sessions and Gap */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">Sessions</Label>
                <Input
                  type="text"
                  value={sessions}
                  onChange={(e) => setSessions(e.target.value)}
                  className="h-10 border-slate-300"
                  placeholder="25"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm text-slate-700">Gap (Days)</Label>
                <Input
                  type="text"
                  value={gap}
                  onChange={(e) => setGap(e.target.value)}
                  className="h-10 border-slate-300"
                  placeholder="1"
                />
              </div>
            </div>

            {/* Skip Days */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">Skip Days (Optional)</Label>
              <div className="flex flex-wrap gap-3">
                {days.map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={day}
                      checked={skipDays.includes(day)}
                      onCheckedChange={() => toggleDay(day)}
                      className="border-slate-400 data-[state=checked]:bg-[#13538a] data-[state=checked]:border-[#13538a]"
                    />
                    <Label
                      htmlFor={day}
                      className="text-sm cursor-pointer text-slate-700"
                    >
                      {day}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t bg-slate-50 px-6 py-4">
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="px-6 h-10 border-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSchedule}
                className="px-6 h-10 bg-[#13538a] hover:bg-[#13538a]/90"
              >
                Schedule Task
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
