"use client"

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface EditFieldDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  label: string;
  value: string;
  fieldType?: "text" | "select" | "date";
  options?: string[];
  onSave: (value: string) => void;
}

export function EditFieldDialog({
  open,
  onOpenChange,
  title,
  label,
  value,
  fieldType = "text",
  options = [],
  onSave,
}: EditFieldDialogProps) {
  const [editValue, setEditValue] = React.useState(value);

  React.useEffect(() => {
    setEditValue(value);
  }, [value, open]);

  const handleSave = () => {
    if (!editValue.trim()) {
      toast.error("This field is required");
      return;
    }
    onSave(editValue);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <div className="flex items-center gap-4">
            <Label className="min-w-[120px] text-right">{label}</Label>
            {fieldType === "select" ? (
              <Select value={editValue} onValueChange={setEditValue}>
                <SelectTrigger className="flex-1 border-2 border-red-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : fieldType === "date" ? (
              <Input
                type="date"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1 border-2 border-red-500"
              />
            ) : (
              <Input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="flex-1 border-2 border-red-500"
              />
            )}
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            className="px-6 bg-[#16a34a] hover:bg-[#15803d] text-white"
          >
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
