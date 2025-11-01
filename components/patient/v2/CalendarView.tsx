"use client"

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface ScheduledTask {
  id: string;
  title: string;
  date: Date;
  time: string;
  category: "radiation" | "chemotherapy" | "doctor-review" | "investigation";
  status: "scheduled" | "completed" | "cancelled";
}

interface CalendarViewProps {
  open: boolean;
  onClose: () => void;
}

// Mock data for scheduled tasks
const mockScheduledTasks: ScheduledTask[] = [
  {
    id: "1",
    title: "Radiation fraction — Fx 15 of 25",
    date: new Date(2025, 9, 30),
    time: "09:00 AM",
    category: "radiation",
    status: "scheduled",
  },
  {
    id: "2",
    title: "Chemo Day (Cycle 4 / 6)",
    date: new Date(2025, 9, 31),
    time: "10:30 AM",
    category: "chemotherapy",
    status: "scheduled",
  },
  {
    id: "3",
    title: "Weekly doctor review during RT",
    date: new Date(2025, 10, 1),
    time: "02:00 PM",
    category: "doctor-review",
    status: "scheduled",
  },
  {
    id: "4",
    title: "CT Simulation (pelvis) — RT planning",
    date: new Date(2025, 10, 3),
    time: "11:00 AM",
    category: "investigation",
    status: "scheduled",
  },
  {
    id: "5",
    title: "Radiation fraction — Fx 16 of 25",
    date: new Date(2025, 10, 1),
    time: "09:00 AM",
    category: "radiation",
    status: "scheduled",
  },
];

const categoryColors = {
  radiation: "bg-purple-500",
  chemotherapy: "bg-blue-500",
  "doctor-review": "bg-green-500",
  investigation: "bg-cyan-500",
};

export function CalendarView({ open, onClose }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const getTasksForDate = (date: Date | null) => {
    if (!date) return [];
    
    return mockScheduledTasks.filter(task => {
      const taskDate = task.date;
      return (
        taskDate.getDate() === date.getDate() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const days = getDaysInMonth(currentDate);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-[900px] p-0 flex flex-col max-w-full">
        {/* Header */}
        <div className="bg-[#13538a] text-white px-3 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
              <h2 className="text-base md:text-xl">Calendar</h2>
              <div className="flex items-center gap-1 md:gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={previousMonth}
                  className="h-7 w-7 md:h-8 md:w-8 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </Button>
                <span className="text-sm md:text-lg min-w-[140px] md:min-w-[180px] text-center">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={nextMonth}
                  className="h-7 w-7 md:h-8 md:w-8 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4" />
                </Button>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentDate(new Date())}
              className="text-white hover:bg-white/20 text-xs md:text-sm"
            >
              Today
            </Button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="flex-1 overflow-y-auto bg-white">
          <div className="p-3 md:p-6">
            {/* Days of Week Header */}
            <div className="grid grid-cols-7 gap-1 md:gap-2 mb-1 md:mb-2">
              {daysOfWeek.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs md:text-sm text-slate-600 py-1 md:py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1 md:gap-2">
              {days.map((date, index) => {
                const tasks = getTasksForDate(date);
                const today = isToday(date);

                return (
                  <div
                    key={index}
                    className={`
                      min-h-[60px] md:min-h-[100px] border rounded-lg p-1 md:p-2
                      ${date ? "bg-white hover:bg-slate-50" : "bg-slate-50"}
                      ${today ? "border-[#13538a] border-2" : "border-slate-200"}
                    `}
                  >
                    {date && (
                      <>
                        <div
                          className={`
                            text-xs md:text-sm mb-1 md:mb-2 w-5 h-5 md:w-7 md:h-7 flex items-center justify-center rounded-full
                            ${today ? "bg-[#13538a] text-white" : "text-slate-900"}
                          `}
                        >
                          {date.getDate()}
                        </div>
                        <div className="space-y-0.5 md:space-y-1">
                          {tasks.slice(0, 2).map((task) => (
                            <div
                              key={task.id}
                              className={`
                                text-[10px] md:text-xs px-1 md:px-2 py-0.5 md:py-1 rounded text-white truncate cursor-pointer
                                hover:opacity-80 transition-opacity
                                ${categoryColors[task.category]}
                              `}
                              title={`${task.title} - ${task.time}`}
                            >
                              <div className="truncate hidden md:block">{task.time}</div>
                              <div className="truncate">{task.title}</div>
                            </div>
                          ))}
                          {tasks.length > 2 && (
                            <div className="text-[10px] md:text-xs text-slate-500 pl-1 md:pl-2">
                              +{tasks.length - 2} more
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t">
              <h3 className="text-xs md:text-sm text-slate-700 mb-2 md:mb-3">Task Categories</h3>
              <div className="grid grid-cols-2 gap-2 md:gap-3">
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 rounded bg-purple-500 flex-shrink-0"></div>
                  <span className="text-xs md:text-sm text-slate-600">Radiation</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 rounded bg-blue-500 flex-shrink-0"></div>
                  <span className="text-xs md:text-sm text-slate-600">Chemotherapy</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 rounded bg-green-500 flex-shrink-0"></div>
                  <span className="text-xs md:text-sm text-slate-600">Doctor Review</span>
                </div>
                <div className="flex items-center gap-1.5 md:gap-2">
                  <div className="w-3 h-3 md:w-4 md:h-4 rounded bg-cyan-500 flex-shrink-0"></div>
                  <span className="text-xs md:text-sm text-slate-600">Investigation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
