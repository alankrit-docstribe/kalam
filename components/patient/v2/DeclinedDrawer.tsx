"use client"

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";
import type { TaskAction } from "@/lib/types/patient.types";

interface DeclinedDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  patientId?: string;
  taskId?: string;
  taskName?: string;
  taskActions?: TaskAction[];
  onBack?: () => void;
}

export function DeclinedDrawer({ open, onClose, taskTitle, patientId, taskId, taskName, taskActions = [], onBack }: DeclinedDrawerProps) {
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  // Handle task action selection
  const handleActionSelection = (actionId: string) => {
    setSelectedTaskIds(prev => {
      if (prev.includes(actionId)) {
        return prev.filter(id => id !== actionId);
      } else {
        return [...prev, actionId];
      }
    });
  };

  const handleSubmit = async () => {
    if (!remarks.trim()) {
      toast.error("Please provide remarks for declining.");
      return;
    }

    if (!patientId) {
      toast.error("Patient ID is missing.");
      return;
    }

    setIsSubmitting(true);

    try {
      const metaData: any = {
        call_duration: "7m 42s",
        agent_name: "Nurse Asha",
        call_type: "outbound",
        task_id: taskId || "",
        task_name: taskName || taskTitle,
        action: "declined",
        entity_type: "task_item"
      };

      // Add declined_data if tasks are selected
      if (selectedTaskIds.length > 0) {
        console.log("[DeclinedDrawer] Adding declined_data:", {
          visit_action_id: selectedTaskIds
        });
        metaData.declined_data = {
          visit_action_id: selectedTaskIds
        };
      }

      const payload = {
        patient_id: patientId,
        call_status: "connected",
        call_reason: "declined",
        call_sub_reason: "",
        remarks: remarks.trim(),
        meta_data: metaData
      };

      console.log("[DeclinedDrawer] Submitting call history:", payload);
      const response = await createCallHistory(payload);

      if (response.success) {
        toast.success("Task marked as declined successfully.");
        // Reset form
        setRemarks("");
        setSelectedTaskIds([]);
        onClose();

        // Refresh the page
        window.location.reload();
      } else {
        throw new Error(response.message || "Failed to mark task as declined");
      }
    } catch (error) {
      console.error("Error marking task as declined:", error);
      toast.error(error instanceof Error ? error.message : "Failed to mark task as declined.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setRemarks("");
    setSelectedTaskIds([]);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-[500px] p-0 flex flex-col max-w-full">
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
              <h2 className="text-base md:text-lg">Declined</h2>
              <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
          {/* Task Actions Selection */}
          {taskActions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Select Tasks to Decline
              </Label>
              <div className="border border-slate-300 rounded-md p-3 max-h-48 overflow-y-auto space-y-2">
                {taskActions.map((action) => (
                  <div
                    key={action.action_id}
                    className="flex items-start gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer"
                    onClick={() => handleActionSelection(action.action_id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedTaskIds.includes(action.action_id)}
                      onChange={() => handleActionSelection(action.action_id)}
                      className="mt-1 rounded border-slate-300"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">{action.title}</p>
                      {action.description && (
                        <p className="text-xs text-slate-500 mt-0.5">{action.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {selectedTaskIds.length > 0 && (
                <p className="text-xs text-slate-600">
                  {selectedTaskIds.length} task{selectedTaskIds.length > 1 ? 's' : ''} selected
                </p>
              )}
            </div>
          )}

          {/* Remarks */}
          <div className="space-y-2">
            <Label className="text-sm text-slate-700">Remarks *</Label>
            <Textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Please provide reason for declining..."
              className="min-h-[120px] resize-none border-slate-300"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t px-6 py-4 flex items-center justify-end gap-3 bg-slate-50">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="border-slate-300 hover:bg-slate-100"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
