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

interface DeclinedDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
}

export function DeclinedDrawer({ open, onClose, taskTitle, onBack }: DeclinedDrawerProps) {
  const [remarks, setRemarks] = useState("");

  const handleSubmit = () => {
    console.log({
      taskTitle,
      remarks,
    });
    // Reset form
    setRemarks("");
    onClose();
  };

  const handleCancel = () => {
    // Reset form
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
              <h2 className="text-base md:text-lg">Declined</h2>
              <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
          {/* Remarks */}
          <div className="space-y-2">
            <Label className="text-sm text-slate-700">Remarks</Label>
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
            className="border-slate-300 hover:bg-slate-100"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            Submit
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
