'use client'

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  dateWindow: {
    from: string | null;
    to: string;
  };
  onDateChange?: (from: string, to: string) => void;
}

export function DashboardHeader({ dateWindow, onDateChange }: DashboardHeaderProps) {
  const [startDate, setStartDate] = useState(dateWindow.from || '');
  const [endDate, setEndDate] = useState(dateWindow.to);

  const formatDate = (date: string | null) => {
    if (!date) return "Beginning";
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleApplyFilter = () => {
    if (onDateChange) {
      onDateChange(startDate, endDate);
    }
  };

  return (
    <div className="px-4 pt-4 pb-2 md:pl-8">
      <Card className="p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-xl font-semibold text-gray-900">Analytics Dashboard</h1>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 font-medium">From:</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-9 text-sm w-40"
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 font-medium">To:</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-9 text-sm w-40"
              />
            </div>

            <Button
              onClick={handleApplyFilter}
              size="sm"
              className="h-9"
            >
              <Calendar className="h-4 w-4 mr-1" />
              Apply
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
