"use client";

import { useState } from "react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { rescheduleAppointment } from "@/lib/services/appointment.service";
import { createCallHistory } from "@/lib/services/call-history.service";
import { toast } from "sonner";
import type {
  Appointment,
  CreateCallHistoryRequest,
} from "@/lib/types/patient.types";

interface RescheduleDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onBack?: () => void;
  appointments: Appointment[];
  onRescheduled?: () => void;
  patientId?: string;
}

export function RescheduleDrawer({
  open,
  onClose,
  taskTitle,
  onBack,
  appointments,
  onRescheduled,
  patientId,
}: RescheduleDrawerProps) {
  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<string>("");
  const [selectedDateTime, setSelectedDateTime] = useState<Date>();
  const [dateTimeOpen, setDateTimeOpen] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only show scheduled and rescheduled appointments
  const eligibleAppointments = appointments.filter((apt) => {
    const status = apt.status?.toLowerCase().trim();
    // Only include appointments with "scheduled" or "rescheduled" status
    return status === "scheduled" || status === "rescheduled";
  });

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

  const handleReschedule = async () => {
    // Validation
    if (!selectedAppointmentId) {
      toast.error("Please select an appointment to reschedule");
      return;
    }

    if (!selectedDateTime) {
      toast.error("Please select a new date and time");
      return;
    }

    if (!remarks.trim()) {
      toast.error("Remarks are required");
      return;
    }

    try {
      setIsSubmitting(true);

      // Format as ISO 8601 datetime string
      const rescheduleAt = selectedDateTime.toISOString();

      // console.log("[RescheduleDrawer] Rescheduling appointment:", {
      //   appointmentId: selectedAppointmentId,
      //   rescheduleAt,
      //   remarks,
      // });

      const selectedAppointment = appointments.find(
        (apt) => apt.appointment_id === selectedAppointmentId
      );

      const actionItems =
        selectedAppointment?.actions?.map((action) => ({
          action_id: action.action_id,
          title: action.title,
          description: action.description,
        })) || [];

      const response = await rescheduleAppointment(selectedAppointmentId, {
        reschedule_at: rescheduleAt,
        remarks: remarks.trim(),
        ...(actionItems.length > 0 ? { action_items: actionItems } : {}),
      });

      // console.log("[RescheduleDrawer] Appointment rescheduled successfully:", response);

      toast.success("Appointment rescheduled successfully", {
        description: `Rescheduled to ${selectedDateTime.toLocaleString()}`,
      });

      // Create call history entry if patientId is available
      if (patientId) {
        try {
          const callHistoryData: CreateCallHistoryRequest = {
            patient_id: patientId,
            call_status: "Connected",
            remarks: `Rescheduled appointment to ${selectedDateTime.toLocaleString()}. Reason: Reschedule Appointment - Patient Request. Remarks: ${remarks}`,
            meta_data: {
              appointment_data: {
                appointment_date: rescheduleAt,
                visit_action_id: actionItems.map((a) => a.action_id),
              },
            },
          };
          await createCallHistory(callHistoryData);
        } catch (callHistoryError) {
          console.error("Failed to create call history", callHistoryError);
        }
      }

      // Call onRescheduled callback if provided
      if (onRescheduled) {
        await onRescheduled();
      }

      // Reset form
      setSelectedAppointmentId("");
      setSelectedDateTime(undefined);
      setRemarks("");
      onClose();
    } catch (error) {
      console.error(
        "[RescheduleDrawer] Error rescheduling appointment:",
        error
      );
      toast.error("Failed to reschedule appointment", {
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
          <div className="bg-blue-600 text-white px-4 md:px-6 py-4 md:py-5">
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
                <h2 className="text-base md:text-lg">Reschedule Appointment</h2>
                <p className="text-xs md:text-sm text-white/80 mt-1">
                  {taskTitle}
                </p>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6 space-y-4 md:space-y-5">
            {/* Task Title Display */}
            {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">Selected Task:</p>
              <p className="text-sm font-medium text-slate-900">{taskTitle}</p>
            </div> */}

            {/* Appointment Selection */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                Select Appointment to Reschedule{" "}
                <span className="text-red-500">*</span>
              </Label>
              {eligibleAppointments.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-sm">
                  No appointments available for rescheduling
                </div>
              ) : (
                <RadioGroup
                  value={selectedAppointmentId}
                  onValueChange={setSelectedAppointmentId}
                >
                  <div className="space-y-2">
                    {eligibleAppointments.map((appointment) => (
                      <div
                        key={appointment.appointment_id}
                        className={`border-2 rounded-lg p-3 cursor-pointer transition-all ${
                          selectedAppointmentId === appointment.appointment_id
                            ? "border-blue-600 bg-blue-50"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <RadioGroupItem
                            value={appointment.appointment_id || ""}
                            id={`reschedule-${appointment.appointment_id}`}
                            className="mt-1"
                          />
                          <label
                            htmlFor={`reschedule-${appointment.appointment_id}`}
                            className="flex-1 cursor-pointer"
                          >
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
                            {appointment.actions &&
                              appointment.actions.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-200">
                                  <p className="text-xs text-slate-500 mb-1">
                                    Tasks:
                                  </p>
                                  <div className="space-y-1">
                                    {appointment.actions.map(
                                      (action, index) => (
                                        <p
                                          key={index}
                                          className="text-xs text-slate-700 pl-2"
                                        >
                                          • {action.title || action.description}
                                        </p>
                                      )
                                    )}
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

            {/* Date and Time Picker */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                New Date & Time <span className="text-red-500">*</span>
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
                        disabled={(date) => date < new Date()}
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
                        className="bg-blue-600 hover:bg-blue-700"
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
              <Label className="text-sm text-slate-700">
                Remarks <span className="text-red-500">*</span>
              </Label>
              <Textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="min-h-[100px] border-slate-300 resize-none"
                placeholder="Add any notes about the reschedule... (required)"
                required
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
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleReschedule}
                disabled={isSubmitting || !remarks.trim()}
                className="px-6 h-10 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Rescheduling..." : "Reschedule"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
