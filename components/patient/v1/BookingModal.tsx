import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, CalendarCheck, X } from "lucide-react";
import { toast } from "sonner";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  isRescheduling?: boolean;
  selectedTasksCount: number;
}

export function BookingModal({
  isOpen,
  onClose,
  isRescheduling = false,
  selectedTasksCount,
}: BookingModalProps) {
  const [status, setStatus] = useState<"booking" | "reschedule">(
    isRescheduling ? "reschedule" : "booking"
  );
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [remarks, setRemarks] = useState("");

  // Check if we're on mobile
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!date || !time) {
      toast.error("Please select both date and time");
      return;
    }

    // Submit booking
    // console.log({
    //   status,
    //   date,
    //   time,
    //   remarks,
    //   tasksCount: selectedTasksCount
    // });

    toast.success(
      isRescheduling
        ? `${selectedTasksCount} task(s) rescheduled successfully!`
        : `${selectedTasksCount} task(s) booked successfully!`
    );

    handleClose();
  };

  const resetForm = () => {
    setStatus(isRescheduling ? "reschedule" : "booking");
    setDate("");
    setTime("");
    setRemarks("");
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  // Form content component
  const FormContent = () => (
    <div className="space-y-4 md:space-y-5">
      {/* Status Select */}
      <div>
        <label className="block text-sm mb-2 text-gray-700 flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#13538a" }}
          />
          Status
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setStatus("booking")}
            className="px-4 py-2.5 rounded-lg border-2 transition-all text-sm"
            style={{
              backgroundColor: status === "booking" ? "#13538a" : "#ffffff",
              borderColor: status === "booking" ? "#13538a" : "#e2e8f0",
              color: status === "booking" ? "#ffffff" : "#374151",
            }}
            disabled={!isRescheduling}
          >
            Booking
          </button>
          <button
            type="button"
            onClick={() => setStatus("reschedule")}
            className="px-4 py-2.5 rounded-lg border-2 transition-all text-sm"
            style={{
              backgroundColor: status === "reschedule" ? "#13538a" : "#ffffff",
              borderColor: status === "reschedule" ? "#13538a" : "#e2e8f0",
              color: status === "reschedule" ? "#ffffff" : "#374151",
            }}
            disabled={!isRescheduling}
          >
            Reschedule
          </button>
        </div>
        {isRescheduling && (
          <p className="text-xs text-gray-500 mt-1.5">
            Reschedule option available for booked appointments
          </p>
        )}
      </div>

      {/* Date Picker */}
      <div>
        <label className="block text-sm mb-2 text-gray-700 flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#13538a" }}
          />
          Appointment Date
        </label>
        <div className="relative">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split("T")[0]}
            className="w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none transition-all text-sm"
            style={{
              borderColor: date ? "#13538a" : "#e2e8f0",
            }}
            required
          />
          <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Time Picker */}
      <div>
        <label className="block text-sm mb-2 text-gray-700 flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#13538a" }}
          />
          Appointment Time
        </label>
        <div className="relative">
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-4 py-2.5 border-2 rounded-lg focus:outline-none transition-all text-sm"
            style={{
              borderColor: time ? "#13538a" : "#e2e8f0",
            }}
            required
          />
          <Clock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Remarks */}
      <div>
        <label className="block text-sm mb-2 text-gray-700 flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: "#13538a" }}
          />
          Remarks <span className="text-gray-400">(Optional)</span>
        </label>
        <textarea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          rows={3}
          placeholder="Add any notes or special instructions..."
          className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:outline-none transition-all resize-none text-sm"
          style={{
            borderColor: remarks ? "#13538a" : "#e2e8f0",
          }}
        />
      </div>
    </div>
  );

  // Action buttons component
  const ActionButtons = () => (
    <div className="flex gap-3 pt-2">
      <button
        type="button"
        onClick={handleClose}
        className="flex-1 px-4 py-2.5 rounded-lg border-2 transition-all text-sm"
        style={{
          backgroundColor: "#ffffff",
          borderColor: "#e2e8f0",
          color: "#374151",
        }}
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={() => handleSubmit()}
        className="flex-1 px-4 py-2.5 rounded-lg border-2 transition-all text-sm shadow-md hover:shadow-lg"
        style={{
          backgroundColor: "#13538a",
          borderColor: "#0d3f6b",
          color: "#ffffff",
        }}
      >
        {isRescheduling ? "Reschedule" : "Book"} Appointment
      </button>
    </div>
  );

  // Mobile: Use Drawer (slides from bottom)
  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DrawerContent className="max-h-[90vh]">
          <DrawerHeader
            className="text-left border-b"
            style={{ backgroundColor: "#f8fafc" }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: "#13538a" }}
                >
                  <CalendarCheck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <DrawerTitle className="text-base text-gray-900">
                    {isRescheduling
                      ? "Reschedule Appointment"
                      : "Book Appointment"}
                  </DrawerTitle>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {selectedTasksCount} task{selectedTasksCount > 1 ? "s" : ""}{" "}
                    selected
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={handleClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DrawerHeader>
          <div className="px-4 py-4 overflow-y-auto">
            <FormContent />
          </div>
          <DrawerFooter className="pt-4 border-t">
            <ActionButtons />
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  // Desktop: Use Dialog
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] p-0 gap-0 overflow-hidden">
        {/* Header */}
        <DialogHeader
          className="px-4 md:px-6 py-3 md:py-4 border-b"
          style={{ backgroundColor: "#f8fafc" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: "#13538a" }}
              >
                <CalendarCheck className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-base md:text-lg text-gray-900">
                  {isRescheduling
                    ? "Reschedule Appointment"
                    : "Book Appointment"}
                </DialogTitle>
                <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                  {selectedTasksCount} task{selectedTasksCount > 1 ? "s" : ""}{" "}
                  selected
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </DialogHeader>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-4 md:px-6 py-4 md:py-6">
          <FormContent />
          <div className="mt-5">
            <ActionButtons />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
