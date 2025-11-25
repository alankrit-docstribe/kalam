"use client";

import { useEffect, useMemo, useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, PlusCircle } from "lucide-react";
import { createVisitAction } from "@/lib/services/patient.service";

type TaskTypeOption = {
  label: string;
  value: string;
};

interface AddTaskDrawerProps {
  open: boolean;
  onClose: () => void;
  patientId: string;
  existingTaskTypes?: TaskTypeOption[];
  onTaskCreated?: () => Promise<void> | void;
}

export function AddTaskDrawer({
  open,
  onClose,
  patientId,
  existingTaskTypes = [],
  onTaskCreated,
}: AddTaskDrawerProps) {
  const [taskTitle, setTaskTitle] = useState("");
  const [taskType, setTaskType] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [status, setStatus] = useState("pending");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uniqueTaskTypes = useMemo(() => {
    const deduped = new Map<string, TaskTypeOption>();
    existingTaskTypes.forEach((option) => {
      const value = option.value?.trim();
      if (!value) return;
      if (!deduped.has(value)) {
        deduped.set(value, {
          value,
          label: option.label?.trim() || value,
        });
      }
    });
    return Array.from(deduped.values());
  }, [existingTaskTypes]);

  useEffect(() => {
    if (!open) {
      setTaskTitle("");
      setTaskType(uniqueTaskTypes[0]?.value || "");
      setFollowUpDate("");
      setStatus("pending");
    } else if (uniqueTaskTypes.length > 0 && !taskType) {
      setTaskType(uniqueTaskTypes[0].value);
    }
  }, [open, uniqueTaskTypes, taskType]);

  const handleCreateTask = async () => {
    if (!taskTitle.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!taskType.trim()) {
      toast.error("Task type is required");
      return;
    }

    try {
      setIsSubmitting(true);

      await createVisitAction({
        patient_id: patientId,
        title: taskTitle.trim(),
        task_type: taskType.trim(),
        follow_up_date: followUpDate || undefined,
        status: status,
      });

      toast.success("Task created successfully");

      if (onTaskCreated) {
        await onTaskCreated();
      }

      onClose();
    } catch (error) {
      console.error("[AddTaskDrawer] Failed to create task:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create task"
      );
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
        <div className="flex flex-col h-full">
          <div className="px-4 md:px-6 py-4 md:py-5 bg-[#13538a]">
            <div className="flex items-center gap-3 text-white">
              <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base md:text-lg font-semibold">Add Task</h2>
                <p className="text-xs md:text-sm text-white/80">
                  Capture a new task for this patient
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-5">
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Task Type / Category <span className="text-red-500">*</span>
              </Label>
              {uniqueTaskTypes.length > 0 ? (
                <Select
                  value={taskType || undefined}
                  onValueChange={(value) => {
                    setTaskType(value);
                  }}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select a task type" />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueTaskTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="rounded-md border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  No task types are configured. Please configure task types
                  before adding a task.
                </div>
              )}
              <p className="text-xs text-slate-500">
                {uniqueTaskTypes.length > 0
                  ? "Select one of the predefined task types that matches this task."
                  : "Task types are managed centrally. Please add task types in settings before creating tasks."}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Description <span className="text-red-500">*</span>
              </Label>
              <Input
                value={taskTitle}
                onChange={(event) => setTaskTitle(event.target.value)}
                placeholder="Enter a short title (e.g., MRI Brain, CBC Panel)"
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Status <span className="text-red-500">*</span>
              </Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="not_advised">Not Advised</SelectItem>
                  <SelectItem value="billed">Billed</SelectItem>
                  <SelectItem value="re-scheduled">Re-scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-slate-700">Follow-up Date</Label>
              <Input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="h-10 block w-full"
                min={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>

          <div className="border-t px-4 md:px-6 py-4 bg-slate-50">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 h-10 border-slate-300"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTask}
                disabled={isSubmitting || uniqueTaskTypes.length === 0}
                className="flex-1 h-10 bg-[#13538a] hover:bg-[#0f4470]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Task"
                )}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
