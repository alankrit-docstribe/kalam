"use client";

import { useState, useMemo } from "react";
import { Calendar as CalendarIcon, Clock, ArrowLeft } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import type { WorkflowStatus, TaskAction } from "@/lib/types/patient.types";
import type { WorkflowTaskType } from "@/lib/types/auth.types";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";

interface FollowUpDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  workflowStatuses?: WorkflowStatus[];
  patientId: string;
  taskId?: string;
  taskName?: string;
  taskTypes?: WorkflowTaskType[];
  taskActions?: TaskAction[];
}

export function FollowUpDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  workflowStatuses = [],
  patientId,
  taskId,
  taskName,
  taskTypes = [],
  taskActions = [],
}: FollowUpDrawerProps) {
  const [callReason, setCallReason] = useState("");
  const [callSubReason, setCallSubReason] = useState("");
  const [followUpDate, setFollowUpDate] = useState<Date>();
  const [followUpTime, setFollowUpTime] = useState("09:00 AM");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [selectedTaskTypes, setSelectedTaskTypes] = useState<Set<string>>(new Set());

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
  // Get hidden workflow statuses based on selected task types
  const getHiddenStatuses = useMemo(() => {
    if (selectedTaskTypes.size === 0) return new Set<string>();
    
    const hiddenStatusCodes = new Set<string>();
    selectedTaskTypes.forEach((selectedTaskTypeCode) => {
      const taskType = taskTypes.find(tt => tt.code === selectedTaskTypeCode);
      if (taskType && taskType.hidden_workflow_statuses) {
        taskType.hidden_workflow_statuses.forEach(code => hiddenStatusCodes.add(code));
      }
    });
    
    return hiddenStatusCodes;
  }, [selectedTaskTypes, taskTypes]);

  // Filter to get only active and visible main call reasons, excluding hidden ones
  const callReasons = useMemo(() => {
    return workflowStatuses.filter(
      (status) => 
        status.is_active && 
        status.config?.is_visible !== false &&
        !getHiddenStatuses.has(status.status_code)
    );
  }, [workflowStatuses, getHiddenStatuses]);

  // console.log('[FollowUpDrawer] Workflow statuses:', {
  //   totalStatuses: workflowStatuses.length,
  //   activeStatuses: callReasons.length,
  //   statuses: callReasons.map(s => ({ code: s.status_code, name: s.status_name, hasChildren: !!s.child_statuses?.length }))
  // });

  // Get sub-reasons (child_statuses) based on selected call reason
  const getSubReasons = (reasonCode: string) => {
    if (!reasonCode) return [];

    // Find the selected status and return its child_statuses
    const selectedStatus = workflowStatuses.find(
      (status) => status.status_code === reasonCode
    );
    const children =
      selectedStatus?.child_statuses?.filter(
        (child) => child.is_active && child.config?.is_visible !== false
      ) || [];

    // console.log('[FollowUpDrawer] Sub-reasons for', reasonCode, ':', {
    //   selectedStatus: selectedStatus?.status_name,
    //   childCount: children.length,
    //   children: children.map(c => ({ code: c.status_code, name: c.status_name }))
    // });

    return children;
  };

  const subReasons = getSubReasons(callReason);

  // Check if follow-up date is required based on call reason or call sub reason
  const isFollowUpDateRequired = () => {
    // Don't require follow-up date if call reason is 'not_interested'
    if (callReason === "not_interested") {
      return false;
    }

    const noFollowUpSubReasons = [
      "invalid_number",
      "wrong_number",
      "no_number",
      "closed_enquiry",
    ];
    return !noFollowUpSubReasons.includes(callSubReason);
  };

  // Reset sub-reason when main reason changes
  const handleCallReasonChange = (newReason: string) => {
    setCallReason(newReason);
    setCallSubReason(""); // Clear sub-reason when parent changes
  };

  // Handle task action selection (for booking)
  const handleActionSelection = (actionId: string) => {
    setSelectedTaskIds((prev) => {
      if (prev.includes(actionId)) {
        return prev.filter((id) => id !== actionId);
      } else {
        return [...prev, actionId];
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

  // Generate time slots for every 30 minutes between 09:00 AM and 09:00 PM
  const generateTimeSlots = () => {
    const slots: string[] = [];
    for (let hour = 9; hour <= 21; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        // Only include 9:00 PM, exclude 9:30 PM
        if (hour === 21 && minute > 0) continue;
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        const ampm = hour >= 12 ? "PM" : "AM";
        const minuteStr = minute.toString().padStart(2, "0");
        slots.push(`${hour12}:${minuteStr} ${ampm}`);
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  const handleSubmit = async () => {
    // Validate required fields
    if (!callReason) {
      toast.error("Call reason is required");
      return;
    }

    if (subReasons.length > 0 && !callSubReason) {
      toast.error("Call sub reason is required");
      return;
    }

    if (taskTypeGroups.length > 0 && selectedTaskIds.length === 0) {
      toast.error("Please select at least one task type");
      return;
    }

    if (isFollowUpDateRequired() && !followUpDate) {
      toast.error("Follow-up date is required");
      return;
    }

    if (!remarks.trim()) {
      toast.error("Remarks are required");
      return;
    }

    try {
      setIsSubmitting(true);

      // Determine call_status based on call_reason
      const callStatus =
        callReason === "couldnt_reach_patient" ||
        callReason === "couldnt_reach" ||
        callReason === "Couldn't Reach"
          ? "not_connected"
          : "connected";

      // Format follow-up date and time
      let followUpDateTime: string | undefined;
      if (followUpDate && followUpTime) {
        // Parse time (e.g., "09:00 AM")
        const [time, period] = followUpTime.split(" ");
        const [hoursPart, minutesPart] = time.split(":");
        let hours = parseInt(hoursPart);
        const minutes = parseInt(minutesPart);

        // Convert to 24-hour format
        if (period === "PM" && hours !== 12) {
          hours += 12;
        } else if (period === "AM" && hours === 12) {
          hours = 0;
        }

        // Create date with selected date and time in IST
        // The user's selected time is assumed to be in IST
        const year = followUpDate.getFullYear();
        const month = followUpDate.getMonth();
        const day = followUpDate.getDate();

        // Create a date string in ISO format for IST timezone
        // Format: YYYY-MM-DDTHH:mm:ss+05:30
        const monthStr = String(month + 1).padStart(2, "0");
        const dayStr = String(day).padStart(2, "0");
        const hoursStr = String(hours).padStart(2, "0");
        const minutesStr = String(minutes).padStart(2, "0");

        followUpDateTime = `${year}-${monthStr}-${dayStr}T${hoursStr}:${minutesStr}:00+05:30`;
      }

      // Prepare meta_data - add appointment_data if call_reason is "booking"
      const metaData: Record<string, unknown> = {
        call_duration: "7m 42s",
        agent_name: "Nurse Asha",
        call_type: "outbound",
        task_id: taskId || "",
        task_name: taskName || taskTitle,
        action: "follow-up",
        entity_type: "patient",
        selected_actions:
          selectedTaskIds.length > 0 ? selectedTaskIds : taskId ? [taskId] : [],
      };

      // Add appointment_data for booking call reason
      const isBookingReason = callReason.toLowerCase().includes("booking");
      if (isBookingReason && followUpDateTime) {
        // console.log("[FollowUpDrawer] Adding appointment_data:", {
        //   visit_action_id: selectedTaskIds,
        //   appointment_date: followUpDateTime
        // });
        metaData.appointment_data = {
          visit_action_id: selectedTaskIds,
          appointment_date: followUpDateTime,
        };
      }

      // Prepare API payload
      const payload = {
        patient_id: patientId,
        call_status: callStatus,
        call_reason: callReason,
        call_sub_reason: callSubReason || "",
        remarks: remarks || "",
        follow_up_date: followUpDateTime,
        meta_data: metaData,
      };

      // console.log("[FollowUpDrawer] Submitting call history:", payload);
      await createCallHistory(payload);

      toast.success("Follow-up has been saved successfully.");

      // Reset form
      setCallReason("");
      setCallSubReason("");
      setFollowUpDate(undefined);
      setFollowUpTime("09:00 AM");
      setSelectedTaskIds([]);
      setRemarks("");

      onClose();

      // Refresh the page
      window.location.reload();
    } catch (error) {
      console.error("Failed to save follow-up:", error);
      toast.error("Failed to save follow-up. Please try again.");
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
                <h2 className="text-base md:text-lg">Follow Up</h2>
                {/* <p className="text-xs md:text-sm text-white/80 mt-1">
                  {taskTitle}
                </p> */}
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Task Type Selection - Show for all call reasons */}
            {taskTypeGroups.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  Select Task Types <span className="text-red-500">*</span>
                </Label>
                <div className="border border-slate-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
                  {taskTypeGroups.map((group) => (
                    <div
                      key={group.taskType}
                      className="flex items-start gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer"
                      onClick={() => handleTaskTypeSelection(group.taskType)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTaskTypes.has(group.taskType)}
                        onChange={() => handleTaskTypeSelection(group.taskType)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900">
                          {group.displayName}
                          <span className="text-slate-500 ml-1">
                            ({group.tasks.length} task{group.tasks.length > 1 ? "s" : ""})
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedTaskIds.length > 0 && (
                  <p className="text-xs text-slate-600">
                    {selectedTaskIds.length} task
                    {selectedTaskIds.length > 1 ? "s" : ""} selected
                  </p>
                )}
              </div>
            )}

            {/* Call Reason */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Call Reason <span className="text-red-500">*</span>
              </Label>
              <Select 
                value={callReason} 
                onValueChange={handleCallReasonChange}
                disabled={taskTypeGroups.length > 0 && selectedTaskIds.length === 0}
              >
                <SelectTrigger className="w-full h-10 border-slate-300">
                  <SelectValue placeholder={
                    taskTypeGroups.length > 0 && selectedTaskIds.length === 0 
                      ? "Please select task type first" 
                      : "Select call reason"
                  } />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {callReasons.length > 0 ? (
                    callReasons.map((status) => (
                      <SelectItem
                        key={status.status_code}
                        value={status.status_code}
                        className="hover:text-white focus:text-white data-[highlighted]:text-white"
                      >
                        {status.status_name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-reasons" disabled>
                      No call reasons available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Call Sub Reason - Only show if sub-reasons exist */}
            {subReasons.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  Call Sub Reason <span className="text-red-500">*</span>
                </Label>
                <Select value={callSubReason} onValueChange={setCallSubReason}>
                  <SelectTrigger className="w-full h-10 border-slate-300">
                    <SelectValue placeholder="Select call sub reason" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {subReasons.map((status) => (
                      <SelectItem
                        key={status.status_code}
                        value={status.status_code}
                        className="hover:text-white focus:text-white data-[highlighted]:text-white"
                      >
                        {status.status_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Follow-up Date and Time */}
            {isFollowUpDateRequired() && (
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  Follow-up Date & Time <span className="text-red-500">*</span>
                </Label>
              <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left h-10 border-slate-300"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 text-slate-500" />
                    <span className="text-sm">
                      {followUpDate && followUpTime ? (
                        `${followUpDate.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} at ${followUpTime}`
                      ) : (
                        <span className="text-muted-foreground">
                          Pick date and time
                        </span>
                      )}
                    </span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Select Follow-up Date & Time</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 p-4">
                    <div className="flex justify-center">
                      <Calendar
                        mode="single"
                        selected={followUpDate}
                        onSelect={(newDate) => setFollowUpDate(newDate)}
                        initialFocus
                      />
                    </div>
                    <div className="border-t pt-4">
                      <Label className="text-sm font-medium mb-2 block">
                        Select Time
                      </Label>
                      <Select
                        value={followUpTime}
                        onValueChange={setFollowUpTime}
                      >
                        <SelectTrigger className="w-full h-10 border-slate-300">
                          <Clock className="mr-2 h-4 w-4 text-slate-500" />
                          <SelectValue placeholder="Pick time" />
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
                    <div className="flex justify-end gap-2 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setCalendarOpen(false)}
                        className="px-4 h-9"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setCalendarOpen(false)}
                        disabled={!followUpDate}
                        className="px-4 h-9 bg-[#13538a] hover:bg-[#13538a]/90"
                      >
                        Confirm
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              </div>
            )}

            {/* Remarks */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Remarks <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter any additional remarks or notes..."
                className="min-h-[120px] resize-none border-slate-300"
              />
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
                onClick={handleSubmit}
                disabled={
                  !callReason ||
                  (subReasons.length > 0 && !callSubReason) ||
                  (taskTypeGroups.length > 0 && selectedTaskIds.length === 0) ||
                  (isFollowUpDateRequired() && !followUpDate) ||
                  !remarks.trim() ||
                  isSubmitting
                }
                className="px-6 h-10 bg-[#13538a] hover:bg-[#13538a]/90 disabled:opacity-50"
              >
                {isSubmitting ? "Saving..." : "Save Follow-up"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
