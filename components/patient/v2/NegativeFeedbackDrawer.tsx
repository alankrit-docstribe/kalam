"use client"

import { useState } from "react";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";

interface NegativeFeedbackDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
}

export function NegativeFeedbackDrawer({ open, onClose, taskTitle, onBack }: NegativeFeedbackDrawerProps) {
  const [feedbackType, setFeedbackType] = useState("patient-concern");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (!feedback.trim()) {
      toast.error("Feedback details are required");
      return;
    }
    // console.log({
    //   taskTitle,
    //   feedbackType,
    //   feedback,
    // });
    // Reset form
    setFeedbackType("patient-concern");
    setFeedback("");
    onClose();
  };

  const handleCancel = () => {
    // Reset form
    setFeedbackType("patient-concern");
    setFeedback("");
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[500px] p-0 flex flex-col max-w-full"
        closeIconClassName="text-white"
      >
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
              <h2 className="text-base md:text-lg">Negative Feedback</h2>
              <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
            </div>
          </div>
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
          {/* Alert Banner */}
          <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-md">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-amber-900">
                This feedback will be reviewed by the clinical team
              </p>
            </div>
          </div>

          {/* Feedback Type */}
          <div className="space-y-3">
            <Label className="text-sm text-slate-700">Feedback Type</Label>
            <RadioGroup value={feedbackType} onValueChange={setFeedbackType}>
              <div className="space-y-2">
                <div className="flex items-start space-x-2">
                  <RadioGroupItem 
                    value="patient-concern" 
                    id="patient-concern" 
                    className="border-[#13538a] text-[#13538a] mt-0.5" 
                  />
                  <Label htmlFor="patient-concern" className="cursor-pointer text-sm">
                    <div>Patient Concern</div>
                    <div className="text-xs text-slate-500">Patient expressed concerns or objections</div>
                  </Label>
                </div>
                
                <div className="flex items-start space-x-2">
                  <RadioGroupItem 
                    value="side-effects" 
                    id="side-effects" 
                    className="border-[#13538a] text-[#13538a] mt-0.5" 
                  />
                  <Label htmlFor="side-effects" className="cursor-pointer text-sm">
                    <div>Side Effects</div>
                    <div className="text-xs text-slate-500">Adverse reactions or complications</div>
                  </Label>
                </div>

                <div className="flex items-start space-x-2">
                  <RadioGroupItem 
                    value="treatment-issue" 
                    id="treatment-issue" 
                    className="border-[#13538a] text-[#13538a] mt-0.5" 
                  />
                  <Label htmlFor="treatment-issue" className="cursor-pointer text-sm">
                    <div>Treatment Issue</div>
                    <div className="text-xs text-slate-500">Problems with treatment delivery or quality</div>
                  </Label>
                </div>

                <div className="flex items-start space-x-2">
                  <RadioGroupItem 
                    value="clinical-error" 
                    id="clinical-error" 
                    className="border-[#13538a] text-[#13538a] mt-0.5" 
                  />
                  <Label htmlFor="clinical-error" className="cursor-pointer text-sm">
                    <div>Clinical Error</div>
                    <div className="text-xs text-slate-500">Medical or procedural errors</div>
                  </Label>
                </div>

                <div className="flex items-start space-x-2">
                  <RadioGroupItem 
                    value="other" 
                    id="other" 
                    className="border-[#13538a] text-[#13538a] mt-0.5" 
                  />
                  <Label htmlFor="other" className="cursor-pointer text-sm">
                    <div>Other</div>
                    <div className="text-xs text-slate-500">Other concerns not listed above</div>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Feedback Details */}
          <div className="space-y-2">
            <Label className="text-sm text-slate-700">
              Feedback Details <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Please provide detailed information about the issue..."
              className="min-h-[150px] resize-none border-slate-300"
            />
            <p className="text-xs text-slate-500">
              Be specific and include relevant details to help the clinical team address the issue
            </p>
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
            disabled={!feedback.trim()}
            className="bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Feedback
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
