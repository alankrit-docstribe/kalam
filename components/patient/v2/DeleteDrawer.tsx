"use client"

import { useState } from "react";
import { Trash2, ArrowLeft } from "lucide-react";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";

interface DeleteDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  onDelete?: (remarks: string) => void;
  patientId: string;
  taskId?: string;
  taskName?: string;
}

export function DeleteDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  onDelete,
  patientId,
  taskId,
  taskName
}: DeleteDrawerProps) {
  const [remarks, setRemarks] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);

      // Prepare API payload for call_history
      const payload = {
        patient_id: patientId,
        call_status: "connected",
        call_reason: "not_advised",
        call_sub_reason: "",
        remarks: remarks || "",
        meta_data: {
          call_duration: "7m 42s",
          agent_name: "Nurse Asha",
          call_type: "outbound",
          task_id: taskId || "",
          task_name: taskName || taskTitle,
          action: "delete",
          entity_type: "patient",
          selected_actions: taskId ? [taskId] : []
        }
      };

      await createCallHistory(payload);

      if (onDelete) {
        await onDelete(remarks);
      }

      toast.success("Task deleted successfully.");

      // Reset form
      setRemarks("");
      onClose();

      // Refresh the page
      window.location.reload();
    } catch (error) {
      console.error("Failed to delete task:", error);
      toast.error("Failed to delete task. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto p-0 max-w-full">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-4 md:px-6 py-4 md:py-5 bg-red-600">
            <div className="flex items-center gap-3 mb-2">
              {onBack && (
                <button
                  onClick={onBack}
                  className="text-white hover:bg-white/10 rounded p-1 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-base md:text-lg text-white font-medium">Delete Task</h2>
              </div>
            </div>
            <p className="text-xs md:text-sm text-white/90 mt-2 line-clamp-2 pl-12">
              {taskTitle}
            </p>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 md:py-8">
            <div className="space-y-6">
              {/* Warning Message */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800">
                  <strong>Warning:</strong> This action cannot be undone. Please provide a reason for deleting this task.
                </p>
              </div>

              {/* Remarks Field */}
              <div className="space-y-2">
                <Label htmlFor="remarks" className="text-sm font-medium text-slate-700">
                  Remarks <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter reason for deletion..."
                  className="min-h-[120px] resize-none"
                  required
                />
                <p className="text-xs text-slate-500">
                  Please explain why this task is being deleted
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t px-4 md:px-6 py-4 md:py-5 bg-slate-50">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isDeleting}
                className="flex-1 h-10 border-slate-300"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleDelete}
                disabled={!remarks.trim() || isDeleting}
                className="flex-1 h-10 bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Task"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
