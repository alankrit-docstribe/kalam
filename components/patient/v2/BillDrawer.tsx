"use client"

import { useState } from "react";
import { Calendar as CalendarIcon, ArrowLeft } from "lucide-react";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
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
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";

interface BillDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  patientId: string;
  taskId?: string;
  taskName?: string;
}

export function BillDrawer({ open, onClose, taskTitle, onBack, patientId, taskId, taskName }: BillDrawerProps) {
  const [date, setDate] = useState<Date>();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      // Prepare API payload for call_history
      const payload = {
        patient_id: patientId,
        call_status: "connected",
        call_reason: "billed",
        call_sub_reason: "",
        remarks: remarks || "",
        meta_data: {
          call_duration: "7m 42s",
          agent_name: "Nurse Asha",
          call_type: "outbound",
          task_id: taskId || "",
          task_name: taskName || taskTitle,
          action: "bill",
          entity_type: "task_item",
          booking_date: date?.toISOString()
        }
      };

      await createCallHistory(payload);

      toast.success("Bill submitted successfully.");

      // Reset form
      setDate(undefined);
      setRemarks("");
      onClose();

      // Refresh the page
      window.location.reload();
    } catch (error) {
      console.error("Failed to submit bill:", error);
      toast.error("Failed to submit bill. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setDate(undefined);
    setRemarks("");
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
              <h2 className="text-base md:text-lg">Bill</h2>
              <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
          {/* Booking Date */}
          <div className="space-y-2">
            <Label className="text-sm text-slate-700">Booking Date</Label>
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

          {/* Remarks */}
          <div className="space-y-2">
            <Label className="text-sm text-slate-700">Remarks</Label>
            <Textarea
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Add any remarks or notes..."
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
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {isSubmitting ? "Submitting..." : "Submit Bill"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
