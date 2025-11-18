"use client";

import { useEffect, useState, useMemo } from "react";
import { Calendar as CalendarIcon, Clock, ArrowLeft } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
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
import { Textarea } from "@/components/ui/textarea";
import { createSchedule } from "@/lib/services/schedule.service";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";
import type {
  CreateScheduleRequest,
  TaskAction,
} from "@/lib/types/patient.types";

type SchedulingType = "SIMPLE" | "WEEKLY" | "CUSTOM";

interface ScheduleDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  patientId: string;
  taskTypeId?: string;
  visitActionId: string;
  workflowId?: string;
  onScheduleCreated?: () => void;
  actionType?: string; // Used as location
  taskActions?: TaskAction[];
}

export function ScheduleDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  patientId,
  taskTypeId,
  visitActionId,
  workflowId,
  onScheduleCreated,
  actionType,
  taskActions = [],
}: ScheduleDrawerProps) {
  const [selectedDateTime, setSelectedDateTime] = useState<Date>();
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [schedulingType, setSchedulingType] =
    useState<SchedulingType>("SIMPLE");
  const [customSessions, setCustomSessions] = useState("25");
  const [customGap, setCustomGap] = useState("1");
  const [customSkipDays, setCustomSkipDays] = useState<string[]>([
    "Sun",
    "Sat",
  ]);
  const [weeklySelectedDays, setWeeklySelectedDays] = useState<string[]>([
    "Mon",
  ]);
  const [numberOfWeeks, setNumberOfWeeks] = useState("4");
  const [advancedRemarks, setAdvancedRemarks] = useState("");
  const [simpleRemarks, setSimpleRemarks] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>(() =>
    visitActionId ? [visitActionId] : []
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Helper function to format task type to title case and remove underscores
  const formatTaskType = (taskType: string): string => {
    return taskType
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Group task actions by action_type (task type)
  const taskTypeGroups = useMemo(() => {
    const groups = new Map<string, TaskAction[]>();
    taskActions.forEach((action) => {
      const taskType = action.action_type || "Other";
      // Filter out medication task types
      if (taskType.toLowerCase() === "medication") return;

      if (!groups.has(taskType)) {
        groups.set(taskType, []);
      }
      groups.get(taskType)!.push(action);
    });
    return Array.from(groups.entries()).map(([taskType, tasks]) => ({
      taskType,
      displayName: formatTaskType(taskType),
      tasks,
    }));
  }, [taskActions]);

  // Track selected task types
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<Set<string>>(new Set());

  const selectedBookingCount = taskActions.reduce((count, action) => {
    if (action.action_id && selectedTaskIds.includes(action.action_id)) {
      return count + 1;
    }
    return count;
  }, 0);

  useEffect(() => {
    if (!open) return;
    setSchedulingType("SIMPLE");
    setSelectedDateTime(undefined);
    setSimpleRemarks("");
    setAdvancedRemarks("");
    setCustomSessions("25");
    setCustomGap("1");
    setCustomSkipDays(["Sun", "Sat"]);
    setWeeklySelectedDays(["Mon"]);
    setNumberOfWeeks("4");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setSelectedTaskIds(visitActionId ? [visitActionId] : []);
  }, [visitActionId, open]);

  // Generate time slots for every 30 minutes between 09:00 and 21:00
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 21; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        // Only include 21:00, exclude 21:30
        if (hour === 21 && minute > 0) continue;
        const hourStr = hour.toString().padStart(2, "0");
        const minuteStr = minute.toString().padStart(2, "0");
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour >= 12 ? "PM" : "AM";
        slots.push({
          value: `${hourStr}:${minuteStr}`,
          label: `${hour12}:${minuteStr} ${ampm}`,
        });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const toggleDay = (day: string) => {
    setCustomSkipDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleWeeklyDay = (day: string) => {
    setWeeklySelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  // Convert day abbreviations to uppercase 3-letter format (SUN, SAT, etc.)
  const convertDaysToCodes = (dayList: string[]): string[] => {
    return dayList.map((day) => day.toUpperCase().slice(0, 3));
  };

  const handleTaskSelection = (actionId: string) => {
    setSelectedTaskIds((prev) =>
      prev.includes(actionId)
        ? prev.filter((id) => id !== actionId)
        : [...prev, actionId]
    );
  };

  // Handle task type selection - selects/deselects all tasks in that type
  const handleTaskTypeSelection = (taskType: string) => {
    const group = taskTypeGroups.find(g => g.taskType === taskType);
    if (!group) return;

    const taskIdsInGroup = group.tasks
      .map(t => t.action_id)
      .filter((id): id is string => Boolean(id));

    setSelectedTaskTypes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(taskType)) {
        // Deselect all tasks in this type
        newSet.delete(taskType);
        setSelectedTaskIds((prevIds) =>
          prevIds.filter(id => !taskIdsInGroup.includes(id))
        );
      } else {
        // Select all tasks in this type
        newSet.add(taskType);
        setSelectedTaskIds((prevIds) => {
          const combined = new Set([...prevIds, ...taskIdsInGroup]);
          return Array.from(combined);
        });
      }
      return newSet;
    });
  };

  const handleSchedule = async () => {
    // Common validation: Date and time
    if (!selectedDateTime) {
      toast.error("Please select a date and time");
      return;
    }

    if (schedulingType === "SIMPLE") {
      // Simple booking validation
      if (!simpleRemarks.trim()) {
        toast.error("Please enter remarks");
        return;
      }

      const appointmentDateTime = selectedDateTime.toISOString();
      const appointmentTaskIds =
        selectedTaskIds.length > 0
          ? selectedTaskIds
          : visitActionId
          ? [visitActionId]
          : [];

      try {
        setIsSubmitting(true);

        const payload = {
          patient_id: patientId,
          call_status: "connected",
          call_reason: "booking",
          call_sub_reason: "",
          remarks: simpleRemarks.trim(),
          follow_up_date: appointmentDateTime,
          meta_data: {
            call_duration: "0m",
            agent_name: "Automated Flow",
            call_type: "outbound",
            task_id: visitActionId,
            task_name: taskTitle,
            action: "booking",
            entity_type: "patient",
            location: actionType || taskTitle,
            selected_actions: appointmentTaskIds,
            appointment_data:
              appointmentTaskIds.length > 0
                ? {
                    visit_action_id: appointmentTaskIds,
                    appointment_date: appointmentDateTime,
                  }
                : undefined,
          },
        };

        // console.log("[ScheduleDrawer] Creating booking via call history:", payload);
        await createCallHistory(payload);

        toast.success("Appointment booked successfully", {
          description: `Booked for ${selectedDateTime.toLocaleString()}`,
        });

        if (onScheduleCreated) {
          await onScheduleCreated();
        }

        setSimpleRemarks("");
        onClose();
      } catch (error) {
        console.error("[ScheduleDrawer] Error booking appointment:", error);
        toast.error("Failed to book appointment", {
          description:
            error instanceof Error
              ? error.message
              : "An unexpected error occurred",
        });
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    // Advanced scheduling validation (CUSTOM and WEEKLY)
    if (!advancedRemarks.trim()) {
      toast.error("Please enter remarks");
      return;
    }

    let totalSessions = 0;
    let gapDays = 0;
    let skipDaysForPayload: string[] | undefined;
    let weeklyPattern: string[] | undefined;
    let weeksCount: number | undefined;

    if (schedulingType === "CUSTOM") {
      // Custom scheduling validation
      if (!customSessions.trim()) {
        toast.error("Please enter the number of sessions");
        return;
      }

      totalSessions = parseInt(customSessions, 10);
      if (isNaN(totalSessions) || totalSessions <= 0) {
        toast.error(
          "Please enter a valid number of sessions (must be greater than 0)"
        );
        return;
      }

      if (!customGap.trim()) {
        toast.error("Please enter the gap between sessions");
        return;
      }

      gapDays = parseInt(customGap, 10);
      if (isNaN(gapDays) || gapDays < 0) {
        toast.error(
          "Please enter a valid gap between sessions (must be 0 or greater)"
        );
        return;
      }

      skipDaysForPayload = convertDaysToCodes(customSkipDays);
    } else if (schedulingType === "WEEKLY") {
      // Weekly scheduling validation
      if (!numberOfWeeks.trim()) {
        toast.error("Please enter the number of weeks");
        return;
      }

      weeksCount = parseInt(numberOfWeeks, 10);
      if (isNaN(weeksCount) || weeksCount <= 0) {
        toast.error(
          "Please enter a valid number of weeks (must be greater than 0)"
        );
        return;
      }

      if (weeklySelectedDays.length === 0) {
        toast.error("Please select at least one day of the week");
        return;
      }

      totalSessions = Math.max(weeklySelectedDays.length * weeksCount, 1);
      gapDays = 0; // Weekly schedules rely on explicit pattern instead of numeric gaps
      weeklyPattern = convertDaysToCodes(weeklySelectedDays);
    }

    try {
      setIsSubmitting(true);

      const formattedDate = selectedDateTime.toISOString().split("T")[0];
      const hours = selectedDateTime.getHours().toString().padStart(2, "0");
      const minutes = selectedDateTime.getMinutes().toString().padStart(2, "0");
      const formattedTime = `${hours}:${minutes}:00`;

      // Map scheduling types: CUSTOM -> SIMPLE, WEEKLY -> WEEKLY_PATTERN
      const apiSchedulingType =
        schedulingType === "CUSTOM"
          ? "SIMPLE"
          : schedulingType === "WEEKLY"
          ? "WEEKLY_PATTERN"
          : schedulingType;

      const scheduleRequest: CreateScheduleRequest = {
        patient_id: patientId,
        task_type_id: taskTypeId || "",
        visit_action_id: visitActionId,
        schedule_name: taskTitle,
        start_date: formattedDate,
        start_time: formattedTime,
        scheduling_type: apiSchedulingType as "SIMPLE" | "WEEKLY" | "CUSTOM",
        total_sessions: totalSessions,
        gap_days: gapDays,
        skip_days: skipDaysForPayload,
        weekly_pattern: weeklyPattern,
        number_of_weeks: weeksCount,
        duration_minutes: 30,
        location: actionType || taskTitle,
        notes: advancedRemarks.trim(),
      };

      // console.log("[ScheduleDrawer] Creating schedule:", scheduleRequest);

      const response = await createSchedule(scheduleRequest);

      // console.log("[ScheduleDrawer] Schedule created successfully:", response);

      toast.success("Schedule created successfully", {
        description: `Created ${response.data.total_sessions} sessions starting from ${formattedDate}`,
      });

      if (onScheduleCreated) {
        await onScheduleCreated();
      }

      onClose();
    } catch (error) {
      console.error("[ScheduleDrawer] Error creating schedule:", error);
      toast.error("Failed to create schedule", {
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto p-0 max-w-full"
        closeIconClassName="text-white"
      >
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
                <p className="text-xs md:text-sm text-white/80 mt-1">
                  {taskTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Task Type Selection (Simple Booking) */}
            {schedulingType === "SIMPLE" && taskTypeGroups.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  Select Task Types to Book
                </Label>
                <div className="border border-slate-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
                  {taskTypeGroups.map((group) => (
                    <div
                      key={group.taskType}
                      className="flex items-start gap-2 p-2 hover:bg-slate-50 rounded"
                    >
                      <Checkbox
                        id={`book-type-${group.taskType}`}
                        checked={selectedTaskTypes.has(group.taskType)}
                        onCheckedChange={() =>
                          handleTaskTypeSelection(group.taskType)
                        }
                        className="mt-1 border-slate-300 data-[state=checked]:bg-[#13538a] data-[state=checked]:border-[#13538a]"
                      />
                      <Label
                        htmlFor={`book-type-${group.taskType}`}
                        className="flex-1 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {group.displayName}
                          <span className="text-slate-500 ml-1">
                            ({group.tasks.length} task{group.tasks.length > 1 ? "s" : ""})
                          </span>
                        </p>
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedBookingCount > 0 && (
                  <p className="text-xs text-slate-600">
                    {selectedBookingCount} task
                    {selectedBookingCount > 1 ? "s" : ""} selected
                  </p>
                )}
              </div>
            )}

            {/* Date and Time Picker */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Start Date & Time <span className="text-red-500">*</span>
              </Label>
              <Dialog open={dateTimeOpen} onOpenChange={setDateTimeOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left h-10 border-slate-300"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-500" />
                    <span className="text-sm">
                      {selectedDateTime
                        ? `${selectedDateTime.toLocaleDateString()} at ${selectedDateTime.toLocaleTimeString(
                            [],
                            { hour: "2-digit", minute: "2-digit" }
                          )}`
                        : "Select date and time"}
                    </span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Select Date & Time</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    {/* Calendar */}
                    <div className="flex justify-center">
                      <Calendar
                        mode="single"
                        selected={selectedDateTime}
                        onSelect={(date) => {
                          if (date) {
                            // Preserve existing time or default to 9:00 AM
                            const newDateTime = new Date(date);
                            if (selectedDateTime) {
                              newDateTime.setHours(selectedDateTime.getHours());
                              newDateTime.setMinutes(
                                selectedDateTime.getMinutes()
                              );
                            } else {
                              newDateTime.setHours(9);
                              newDateTime.setMinutes(0);
                            }
                            setSelectedDateTime(newDateTime);
                          }
                        }}
                        initialFocus
                      />
                    </div>

                    {/* Time Selector */}
                    <div className="space-y-2 px-4">
                      <Label className="text-sm text-slate-700">
                        Select Time
                      </Label>
                      <Select
                        value={
                          selectedDateTime
                            ? `${selectedDateTime
                                .getHours()
                                .toString()
                                .padStart(2, "0")}:${selectedDateTime
                                .getMinutes()
                                .toString()
                                .padStart(2, "0")}`
                            : undefined
                        }
                        onValueChange={(time) => {
                          const [hours, minutes] = time.split(":").map(Number);
                          const newDateTime = selectedDateTime
                            ? new Date(selectedDateTime)
                            : new Date();
                          newDateTime.setHours(hours);
                          newDateTime.setMinutes(minutes);
                          newDateTime.setSeconds(0);
                          setSelectedDateTime(newDateTime);
                        }}
                      >
                        <SelectTrigger className="w-full h-10 border-slate-300">
                          <Clock className="mr-2 h-4 w-4 text-slate-500" />
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[300px]">
                          {timeSlots.map((slot) => (
                            <SelectItem key={slot.value} value={slot.value}>
                              {slot.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Confirm Button */}
                    <div className="flex justify-end px-4">
                      <Button
                        onClick={() => setDateTimeOpen(false)}
                        disabled={!selectedDateTime}
                        className="bg-[#13538a] hover:bg-[#13538a]/90"
                      >
                        Confirm
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Scheduling Type */}
            {(actionType?.toLowerCase() === "chemotherapy" ||
              actionType?.toLowerCase() === "radiation" ||
              actionType?.toLowerCase() === "radiation therapy" ||
              actionType?.toLowerCase() === "radiation_therapy") && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  Scheduling Type <span className="text-red-500">*</span>
                </Label>
                <RadioGroup
                  value={schedulingType}
                  onValueChange={(value) =>
                    setSchedulingType(value as SchedulingType)
                  }
                >
                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="SIMPLE"
                        id="simple"
                        className="border-[#13538a] text-[#13538a]"
                      />
                      <Label
                        htmlFor="simple"
                        className="cursor-pointer text-sm"
                      >
                        Simple
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="WEEKLY"
                        id="weekly"
                        className="border-[#13538a] text-[#13538a]"
                      />
                      <Label
                        htmlFor="weekly"
                        className="cursor-pointer text-sm"
                      >
                        Weekly
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="CUSTOM"
                        id="custom"
                        className="border-[#13538a] text-[#13538a]"
                      />
                      <Label
                        htmlFor="custom"
                        className="cursor-pointer text-sm"
                      >
                        Custom
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* Simple Scheduling */}
            {schedulingType === "SIMPLE" && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Remarks <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    value={simpleRemarks}
                    onChange={(e) => setSimpleRemarks(e.target.value)}
                    placeholder="Add booking remarks for the patient"
                    className="min-h-[120px] resize-none border-slate-300"
                  />
                </div>
              </>
            )}

            {/* Custom Scheduling */}
            {schedulingType === "CUSTOM" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm text-slate-700">
                      Sessions <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      value={customSessions}
                      onChange={(e) => setCustomSessions(e.target.value)}
                      className="h-10 border-slate-300"
                      placeholder="25"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm text-slate-700">
                      Gap (Days) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      value={customGap}
                      onChange={(e) => setCustomGap(e.target.value)}
                      className="h-10 border-slate-300"
                      placeholder="1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Skip Days (Optional)
                  </Label>
                  <div className="flex flex-wrap gap-3">
                    {days.map((day) => (
                      <div key={day} className="flex items-center space-x-2">
                        <Checkbox
                          id={day}
                          checked={customSkipDays.includes(day)}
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

                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Remarks <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={advancedRemarks}
                    onChange={(e) => setAdvancedRemarks(e.target.value)}
                    className="h-10 border-slate-300"
                    placeholder="e.g., Patient prefers morning appointments"
                    required
                  />
                </div>
              </>
            )}

            {/* Weekly Scheduling */}
            {schedulingType === "WEEKLY" && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Number of Weeks <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={numberOfWeeks}
                    onChange={(e) => setNumberOfWeeks(e.target.value)}
                    className="h-10 border-slate-300"
                    placeholder="4"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Select Days of Week <span className="text-red-500">*</span>
                  </Label>
                  <div className="flex flex-wrap gap-3">
                    {days.map((day) => (
                      <div
                        key={`weekly-${day}`}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={`weekly-${day}`}
                          checked={weeklySelectedDays.includes(day)}
                          onCheckedChange={() => toggleWeeklyDay(day)}
                          className="border-slate-400 data-[state=checked]:bg-[#13538a] data-[state=checked]:border-[#13538a]"
                        />
                        <Label
                          htmlFor={`weekly-${day}`}
                          className="text-sm cursor-pointer text-slate-700"
                        >
                          {day}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm text-slate-700">
                    Remarks <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    value={advancedRemarks}
                    onChange={(e) => setAdvancedRemarks(e.target.value)}
                    className="h-10 border-slate-300"
                    placeholder="Details about the weekly pattern"
                    required
                  />
                </div>
              </>
            )}
          </div>

          {/* Footer Actions */}
          <div className="border-t bg-slate-50 px-6 py-4">
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-6 h-10 border-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSchedule}
                disabled={isSubmitting}
                className="px-6 h-10 bg-[#13538a] hover:bg-[#13538a]/90"
              >
                {isSubmitting
                  ? schedulingType === "SIMPLE"
                    ? "Booking..."
                    : "Creating..."
                  : schedulingType === "SIMPLE"
                  ? "Book Appointment"
                  : "Schedule Task"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
