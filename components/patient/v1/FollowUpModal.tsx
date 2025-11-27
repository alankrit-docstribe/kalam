import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Clock, Calendar as CalendarIcon, X } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";

interface FollowUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (data: FollowUpData) => void;
}

export interface FollowUpData {
  status: string;
  subStatus?: string;
  followUpDate?: Date;
  followUpTime?: string;
  remarks: string;
}

const STATUS_OPTIONS = [
  { value: 'callback', label: 'Call back later' },
  { value: 'couldnt-reach', label: "Couldn't reach patient" },
  { value: 'closed', label: 'Closed enquiry' },
  { value: 'not_interested', label: 'Not interested' },
];

const SUB_STATUS_OPTIONS = [
  { value: 'busy-tone', label: 'Busy tone' },
  { value: 'phone-off', label: 'Phone off' },
  { value: 'wrong-number', label: 'Wrong number' },
  { value: 'no-number', label: 'No number' },
  { value: 'invalid-number', label: 'Invalid number' },
];

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM', '02:00 PM', '02:30 PM',
  '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
  '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM',
];

export function FollowUpModal({ isOpen, onClose, onSubmit }: FollowUpModalProps) {
  const [status, setStatus] = useState<string>('');
  const [subStatus, setSubStatus] = useState<string>('');
  const [followUpDate, setFollowUpDate] = useState<Date | undefined>();
  const [followUpTime, setFollowUpTime] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  // Check if we're on mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleSubmit = () => {
    // Validate required fields
    if (!status) {
      toast.error("Status is required");
      return;
    }

    if (status === 'couldnt-reach' && !subStatus) {
      toast.error("Reason is required");
      return;
    }

    // Follow-up date and time are not required for 'closed' or 'not_interested' status
    if (status !== 'closed' && status !== 'not_interested' && (!followUpDate || !followUpTime)) {
      toast.error("Follow-up date and time are required");
      return;
    }

    if (!remarks.trim()) {
      toast.error("Remarks are required");
      return;
    }

    const data: FollowUpData = {
      status,
      subStatus: status === 'couldnt-reach' ? subStatus : undefined,
      followUpDate: (status !== 'closed' && status !== 'not_interested') ? followUpDate : undefined,
      followUpTime: (status !== 'closed' && status !== 'not_interested') ? followUpTime : undefined,
      remarks,
    };

    onSubmit?.(data);
    handleClose();
  };

  const handleClose = () => {
    // Reset form
    setStatus('');
    setSubStatus('');
    setFollowUpDate(undefined);
    setFollowUpTime('');
    setRemarks('');
    setIsCalendarOpen(false);
    onClose();
  };

  const isSubmitDisabled = () => {
    if (!status) return true;
    if (status === 'couldnt-reach' && !subStatus) return true;
    // Follow-up date and time are not required for 'closed' or 'not_interested' status
    if (status !== 'closed' && status !== 'not_interested' && (!followUpDate || !followUpTime)) return true;
    if (!remarks.trim()) return true;
    return false;
  };

  const ModalContent = () => (
    <div className="space-y-4 py-2">
      {/* Status Dropdown */}
      <div className="space-y-2">
        <Label htmlFor="status" className="text-sm font-medium">
          Status <span className="text-red-500">*</span>
        </Label>
        <Select value={status} onValueChange={(value) => {
          setStatus(value);
          // Reset sub-fields when status changes
          if (value !== 'couldnt-reach') setSubStatus('');
          if (value !== 'callback') {
            setFollowUpDate(undefined);
            setFollowUpTime('');
          }
        }}>
          <SelectTrigger id="status" className="w-full">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sub-Status (only for "Couldn't reach patient") */}
      {status === 'couldnt-reach' && (
        <div className="space-y-2">
          <Label htmlFor="sub-status" className="text-sm font-medium">
            Reason <span className="text-red-500">*</span>
          </Label>
          <Select value={subStatus} onValueChange={setSubStatus}>
            <SelectTrigger id="sub-status" className="w-full">
              <SelectValue placeholder="Select reason" />
            </SelectTrigger>
            <SelectContent>
              {SUB_STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Follow-up Date & Time - Hidden when status is 'closed' or 'not_interested' */}
      {status !== 'closed' && status !== 'not_interested' && (
        <div className="space-y-2">
          <Label className="text-sm font-medium">
            Follow-up Date & Time <span className="text-red-500">*</span>
          </Label>
          <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {followUpDate && followUpTime ? (
                  <span>{format(followUpDate, 'MMM dd, yyyy')} at {followUpTime}</span>
                ) : (
                  <span className="text-muted-foreground">Pick date and time</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <div className="p-3 space-y-3">
                <Calendar
                  mode="single"
                  selected={followUpDate}
                  onSelect={(date) => setFollowUpDate(date)}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  initialFocus
                />
                <div className="border-t pt-3">
                  <Label className="text-sm font-medium mb-2 block">Select Time</Label>
                  <Select value={followUpTime} onValueChange={(time) => {
                    setFollowUpTime(time);
                    if (followUpDate) {
                      setIsCalendarOpen(false);
                    }
                  }}>
                    <SelectTrigger className="w-full">
                      <Clock className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Pick time" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {TIME_SLOTS.map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}

      {/* Remarks */}
      <div className="space-y-2">
        <Label htmlFor="remarks" className="text-sm font-medium">
          Remarks <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="remarks"
          placeholder="Add any additional notes..."
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          rows={4}
          className="resize-none"
        />
      </div>
    </div>
  );

  const ActionButtons = () => (
    <div className="flex gap-2 justify-end">
      <Button variant="outline" onClick={handleClose}>
        Cancel
      </Button>
      <Button
        onClick={handleSubmit}
        disabled={isSubmitDisabled()}
        className="text-white"
        style={{ backgroundColor: '#13538a' }}
      >
        Submit Follow-Up
      </Button>
    </div>
  );

  // Mobile: Use Drawer
  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DrawerContent className="max-h-[90vh]">
          <DrawerHeader className="text-left border-b">
            <div className="flex items-center justify-between">
              <DrawerTitle className="text-lg" style={{ color: '#13538a' }}>
                Patient Follow-Up
              </DrawerTitle>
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
          <div className="px-4 overflow-y-auto">
            <ModalContent />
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
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl" style={{ color: '#13538a' }}>
            Patient Follow-Up
          </DialogTitle>
        </DialogHeader>
        <ModalContent />
        <DialogFooter>
          <ActionButtons />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
