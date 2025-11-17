"use client"

import { useState } from "react";
import { ArrowLeft, AlertTriangle, Calendar } from "lucide-react";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cancelAppointment } from "@/lib/services/appointment.service";
import { toast } from "sonner";
import type { Appointment } from "@/lib/types/patient.types";

interface CancelDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  appointments: Appointment[];
  onCancelled?: () => void;
}

export function CancelDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  appointments,
  onCancelled,
}: CancelDrawerProps) {
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string>("");
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter out appointments that are already cancelled/declined/not advised
  const excludedStatuses = new Set([
    "cancel",
    "canceled",
    "cancelled",
    "decline",
    "declined",
    "delcline",
    "not_advised",
    "not advised",
  ]);
  const eligibleAppointments = appointments.filter((apt) => {
    const status = apt.status?.toLowerCase();
    return !status || !excludedStatuses.has(status);
  });

  // console.log('[CancelDrawer] Rendered with:', { open, taskTitle, eligibleAppointmentsCount: eligibleAppointments.length });

  const handleCancel = async () => {
    // Validation
    if (!selectedAppointmentId) {
      toast.error("Please select an appointment to cancel");
      return;
    }

    const trimmedRemarks = remarks.trim();

    if (!trimmedRemarks) {
      toast.error("Please provide a reason for cancellation");
      return;
    }

    try {
      setIsSubmitting(true);

      // console.log("[CancelDrawer] Cancelling appointment:", {
      //   appointmentId: selectedAppointmentId,
      //   remarks: trimmedRemarks,
      // });

      const response = await cancelAppointment(selectedAppointmentId, {
        remarks: trimmedRemarks,
      });

      // console.log("[CancelDrawer] Appointment cancelled successfully:", response);

      toast.success("Appointment cancelled successfully");

      // Call onCancelled callback if provided
      if (onCancelled) {
        await onCancelled();
      }

      // Reset form
      setSelectedAppointmentId("");
      setRemarks("");
      onClose();
    } catch (error) {
      console.error("[CancelDrawer] Error cancelling appointment:", error);
      toast.error("Failed to cancel appointment", {
        description: error instanceof Error ? error.message : "An unexpected error occurred",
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
          <div className="bg-orange-600 text-white px-4 md:px-6 py-4 md:py-5">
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
                <h2 className="text-base md:text-lg">Cancel Appointment</h2>
                <p className="text-xs md:text-sm text-white/80 mt-1">{taskTitle}</p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Warning Message */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-orange-900 mb-1">
                  Confirm Cancellation
                </h3>
                <p className="text-xs text-orange-700">
                  This action will cancel the appointment. This cannot be undone.
                </p>
              </div>
            </div>

            {/* Appointment Selection */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Select Appointment to Cancel <span className="text-red-500">*</span>
              </Label>
              {eligibleAppointments.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No appointments available to cancel
                </div>
              ) : (
                <RadioGroup value={selectedAppointmentId} onValueChange={setSelectedAppointmentId}>
                  <div className="space-y-2">
                    {eligibleAppointments.map((appointment) => (
                      <div
                        key={appointment.appointment_id}
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          selectedAppointmentId === appointment.appointment_id
                            ? "border-orange-600 bg-orange-50"
                            : "border-slate-200 hover:border-orange-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <RadioGroupItem
                            value={appointment.appointment_id || ""}
                            id={appointment.appointment_id}
                            className="mt-1"
                          />
                          <label
                            htmlFor={appointment.appointment_id}
                            className="flex-1 cursor-pointer"
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="w-4 h-4 text-slate-600" />
                              <span className="text-sm font-medium text-slate-900">
                                {new Date(appointment.appointment_date || "").toLocaleString('en-US', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short'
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
                            {appointment.actions && appointment.actions.length > 0 && (
                              <div className="mt-2 pt-2 border-t border-slate-200">
                                <p className="text-xs text-slate-500 mb-1">Tasks:</p>
                                <div className="space-y-1">
                                  {appointment.actions.map((action, index) => (
                                    <p key={index} className="text-xs text-slate-700 pl-2">
                                      • {action.title || action.description}
                                    </p>
                                  ))}
                                </div>
                              </div>
                            )}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              )}
            </div>

            {/* Remarks */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Reason for Cancellation <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
                className="min-h-[120px] border-slate-300 resize-none"
                placeholder="Please provide a reason for cancelling this appointment..."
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
                disabled={isSubmitting}
                className="px-6 h-10 border-slate-300"
              >
                Keep Appointment
              </Button>
              <Button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="px-6 h-10 bg-orange-600 hover:bg-orange-700"
              >
                {isSubmitting ? "Cancelling..." : "Cancel Appointment"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
