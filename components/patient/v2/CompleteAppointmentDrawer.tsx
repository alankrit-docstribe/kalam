"use client";

import { useState, useMemo } from "react";
import { Calendar as CalendarIcon, Clock, ArrowLeft } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";
import type { Appointment, TaskAction } from "@/lib/types/patient.types";

interface CompleteAppointmentDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  appointments: Appointment[];
  taskActions: TaskAction[];
  patientId: string;
  onCompleted?: () => void;
}

export function CompleteAppointmentDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  appointments,
  taskActions,
  patientId,
  onCompleted,
}: CompleteAppointmentDrawerProps) {
  const [selectedAppointmentIds, setSelectedAppointmentIds] = useState<
    string[]
  >([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [selectedDateTime, setSelectedDateTime] = useState<Date>();
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<Set<string>>(new Set());

  // Filter appointments that are still eligible to be marked as visited
  const excludedStatuses = new Set([
    "cancel",
    "canceled",
    "cancelled",
    "decline",
    "declined",
    "delcline",
    "not_advised",
    "not advised",
    "no_show",
    "no show",
    "not_show",
    "visited",
    "completed",
  ]);
  const eligibleAppointments = appointments.filter((apt) => {
    const status = apt.status?.toLowerCase();
    return !status || !excludedStatuses.has(status);
  });

  // Tasks without associated appointments that still need completion
  const tasksWithoutAppointment = taskActions.filter(
    (task) => !task.associated_appointment_id
  );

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
    tasksWithoutAppointment.forEach((action) => {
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
  }, [tasksWithoutAppointment]);

  const totalSelections =
    selectedAppointmentIds.length + selectedTaskIds.length;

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

  const handleComplete = async () => {
    // Validation
    const hasAppointments = selectedAppointmentIds.length > 0;
    const hasTasks = selectedTaskIds.length > 0;

    if (!hasAppointments && !hasTasks) {
      toast.error("Please select at least one appointment or task to mark as visited");
      return;
    }

    if (!selectedDateTime) {
      toast.error("Please select visit date and time");
      return;
    }

    try {
      setIsSubmitting(true);

      // Convert selectedDateTime to IST (UTC+5:30)
      const istOffset = 5.5 * 60 * 60 * 1000; // IST offset in milliseconds
      const istDate = new Date(selectedDateTime.getTime() + istOffset);
      const followUpDate = istDate.toISOString().replace("Z", "+05:30");

      const basePayload = {
        patient_id: patientId,
        call_status: "connected",
        call_reason: "visited",
        call_sub_reason: "",
        remarks: remarks || "",
        follow_up_date: followUpDate,
      };

      const buildMetaData = (
        entityType: "patient" | "task_item",
        visitedData: Record<string, string[]>,
        selectedActionIds: string[]
      ) => ({
        call_duration: "5m 30s",
        agent_name: "Nurse Assistant",
        call_type: "outbound",
        entity_type: entityType,
        action: "complete_appointment",
        visited_data: visitedData,
        selected_actions: selectedActionIds,
      });

      const requests: Promise<unknown>[] = [];

      if (hasAppointments) {
        // Get all action IDs from the selected appointments
        const selectedAppointmentActionIds = eligibleAppointments
          .filter(apt => selectedAppointmentIds.includes(apt.appointment_id || ""))
          .flatMap(apt => apt.actions || [])
          .map(action => action.action_id)
          .filter((id): id is string => Boolean(id));

        const appointmentPayload = {
          ...basePayload,
          meta_data: buildMetaData(
            "patient",
            {
              appointment_ids: selectedAppointmentIds,
            },
            selectedAppointmentActionIds
          ),
        };
        requests.push(createCallHistory(appointmentPayload));
      }

      if (hasTasks) {
        const taskPayload = {
          ...basePayload,
          meta_data: buildMetaData(
            "task_item",
            {
              visit_action_ids: selectedTaskIds,
            },
            selectedTaskIds
          ),
        };
        requests.push(createCallHistory(taskPayload));
      }

      await Promise.all(requests);

      const successParts = [];
      if (hasAppointments) {
        const appointmentText =
          selectedAppointmentIds.length === 1
            ? "Appointment"
            : `${selectedAppointmentIds.length} appointments`;
        successParts.push(`${appointmentText} marked as visited`);
      }
      if (hasTasks) {
        const tasksText =
          selectedTaskIds.length === 1
            ? "Task"
            : `${selectedTaskIds.length} tasks`;
        successParts.push(`${tasksText} marked as visited`);
      }
      toast.success(successParts.join(" & "), {
        description: `Visit recorded for ${selectedDateTime.toLocaleString()}`,
      });

      // Call onCompleted callback if provided
      if (onCompleted) {
        await onCompleted();
      }

      // Reset form
      setSelectedAppointmentIds([]);
      setSelectedTaskIds([]);
      setSelectedDateTime(undefined);
      setRemarks("");
      onClose();

      // Refresh the page
      window.location.reload();
    } catch (error) {
      console.error(
        "[CompleteAppointmentDrawer] Error marking appointment as visited:",
        error
      );
      toast.error("Failed to mark appointment as visited", {
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setSelectedAppointmentIds([]);
    setSelectedTaskIds([]);
    setSelectedDateTime(undefined);
    setRemarks("");
    onClose();
  };

  // Toggle appointment selection
  const handleToggleAppointment = (appointmentId: string) => {
    setSelectedAppointmentIds((prev) => {
      if (prev.includes(appointmentId)) {
        return prev.filter((id) => id !== appointmentId);
      } else {
        return [...prev, appointmentId];
      }
    });
  };

  const handleToggleTask = (taskId: string) => {
    if (!taskId) return;
    setSelectedTaskIds((prev) => {
      if (prev.includes(taskId)) {
        return prev.filter((id) => id !== taskId);
      } else {
        return [...prev, taskId];
      }
    });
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
          const combined = [...prevIds, ...taskIdsInGroup];
          return Array.from(new Set(combined));
        });
      }
      return newSet;
    });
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
          <div className="bg-teal-600 text-white px-4 md:px-6 py-4 md:py-5">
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
                <h2 className="text-base md:text-lg">Complete Appointment</h2>
                <p className="text-xs md:text-sm text-white/80 mt-1">
                  {taskTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Appointment Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-slate-700">
                  Select Appointments to Mark as Visited{" "}
                  <span className="text-red-500">*</span>
                </Label>
                {totalSelections > 0 && (
                  <span className="text-xs text-teal-600 font-medium">
                    {totalSelections} selected
                  </span>
                )}
              </div>
              {eligibleAppointments.length === 0 &&
              tasksWithoutAppointment.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No scheduled appointments or open tasks found
                </div>
              ) : (
                <>
                  {eligibleAppointments.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs uppercase text-slate-500 tracking-wide">
                        Appointments
                      </p>
                      {eligibleAppointments.map((appointment) => {
                        const appointmentId = appointment.appointment_id || "";
                        const isSelected =
                          appointmentId &&
                          selectedAppointmentIds.includes(appointmentId);
                        return (
                          <div
                            key={appointment.appointment_id}
                            onClick={() =>
                              handleToggleAppointment(appointmentId)
                            }
                            className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                              isSelected
                                ? "border-teal-600 bg-teal-50"
                                : "border-slate-200 hover:border-teal-300"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() =>
                                  handleToggleAppointment(appointmentId)
                                }
                                id={`complete-${appointment.appointment_id}`}
                                className="mt-1"
                              />
                              <label
                                htmlFor={`complete-${appointment.appointment_id}`}
                                className="flex-1 cursor-pointer"
                                onClick={(e) => e.preventDefault()}
                              >
                                {/* Show titles from all actions if available */}
                                {appointment.actions &&
                                  appointment.actions.length > 0 && (
                                    <div className="mb-2">
                                      {appointment.actions.map((action, index) => (
                                        action.title && (
                                          <p key={index} className="text-sm font-semibold text-slate-900">
                                            {action.title}
                                          </p>
                                        )
                                      ))}
                                    </div>
                                  )}
                                <div className="flex items-center gap-2 mb-1">
                                  <CalendarIcon className="w-4 h-4 text-slate-600" />
                                  <span className="text-sm font-medium text-slate-900">
                                    {new Date(
                                      appointment.appointment_date || ""
                                    ).toLocaleString("en-US", {
                                      dateStyle: "medium",
                                      timeStyle: "short",
                                    })}
                                  </span>
                                </div>
                                {appointment.appointment_code && (
                                  <p className="text-xs text-slate-500">
                                    Code: {appointment.appointment_code}
                                  </p>
                                )}
                                {appointment.doctor_name && (
                                  <p className="text-xs text-slate-600 mt-1">
                                    Doctor: {appointment.doctor_name}
                                  </p>
                                )}
                                {appointment.department && (
                                  <p className="text-xs text-slate-600">
                                    Department: {appointment.department}
                                  </p>
                                )}
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {taskTypeGroups.length > 0 && (
                    <div className="space-y-2 pt-4 border-t border-slate-100">
                      <p className="text-xs uppercase text-slate-500 tracking-wide">
                        Task Types without scheduled appointment
                      </p>
                      {taskTypeGroups.map((group) => {
                        const isSelected = selectedTaskTypes.has(group.taskType);
                        return (
                          <div
                            key={group.taskType}
                            onClick={() => handleTaskTypeSelection(group.taskType)}
                            className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                              isSelected
                                ? "border-teal-600 bg-teal-50"
                                : "border-slate-200 hover:border-teal-300"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <Checkbox
                                checked={isSelected}
                                onCheckedChange={() => handleTaskTypeSelection(group.taskType)}
                                id={`complete-tasktype-${group.taskType}`}
                                className="mt-1"
                              />
                              <label
                                htmlFor={`complete-tasktype-${group.taskType}`}
                                className="flex-1 cursor-pointer"
                                onClick={(e) => e.preventDefault()}
                              >
                                <p className="text-sm font-semibold text-slate-900 mb-2">
                                  {group.displayName}
                                  <span className="text-slate-500 ml-1 font-normal">
                                    ({group.tasks.length} task{group.tasks.length > 1 ? "s" : ""})
                                  </span>
                                </p>
                                <p className="text-xs text-slate-600">
                                  All tasks in this type will be marked as visited
                                </p>
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Date and Time Picker */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Visit Date & Time <span className="text-red-500">*</span>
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
                        : "Select visit date and time"}
                    </span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Select Visit Date & Time</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    {/* Calendar */}
                    <div className="flex justify-center">
                      <Calendar
                        mode="single"
                        selected={selectedDateTime}
                        onSelect={(date) => {
                          if (date) {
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
                        disabled={(date) => date > new Date()}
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
                        className="bg-teal-600 hover:bg-teal-700"
                      >
                        Confirm
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">Remarks</Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="min-h-[100px] border-slate-300 resize-none"
                placeholder="Add any notes about the visit... (optional)"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="border-t bg-slate-50 px-6 py-4">
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="px-6 h-10 border-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleComplete}
                disabled={
                  isSubmitting ||
                  (selectedAppointmentIds.length === 0 &&
                    selectedTaskIds.length === 0) ||
                  !selectedDateTime
                }
                className="px-6 h-10 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Mark as Visited"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
