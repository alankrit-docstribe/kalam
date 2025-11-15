"use client";

import { useState } from "react";
import { Calendar, BarChart3, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  dateWindow: {
    from: string | null;
    to: string;
  };
  onDateChange?: (from: string, to: string) => void;
  activeTab?: "overview" | "performance";
  onTabChange?: (tab: "overview" | "performance") => void;
}

export function DashboardHeader({
  dateWindow,
  onDateChange,
  activeTab = "overview",
  onTabChange,
}: DashboardHeaderProps) {
  const [startDate, setStartDate] = useState(dateWindow.from || "");
  const [endDate, setEndDate] = useState(dateWindow.to);

  const formatDate = (date: string | null) => {
    if (!date) return "Beginning";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleApplyFilter = () => {
    if (onDateChange) {
      onDateChange(startDate, endDate);
    }
  };

  return (
    <div className="px-4 pt-4 pb-2 md:pl-8">
      <Card className="p-3 md:p-4">
        {/* Mobile Layout */}
        <div className="md:hidden space-y-3">
          {/* Title */}
          <h1 className="text-lg font-semibold text-gray-900">
            Analytics Dashboard
          </h1>

          {/* Tabs */}
          {onTabChange && (
            <div className="flex gap-1 bg-slate-100 rounded-md p-1">
              <button
                onClick={() => onTabChange("overview")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded text-sm font-medium transition-colors ${
                  activeTab === "overview"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Overview
              </button>
              <button
                onClick={() => onTabChange("performance")}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded text-sm font-medium transition-colors ${
                  activeTab === "performance"
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                Performance
              </button>
            </div>
          )}

          {/* Date Filters */}
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-medium">
                  From
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-600 font-medium">To</label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>
            <Button
              onClick={handleApplyFilter}
              size="sm"
              className="h-9 w-full"
            >
              <Calendar className="h-4 w-4 mr-1" />
              Apply Filter
            </Button>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-semibold text-gray-900">
              Analytics Dashboard
            </h1>

            {/* Tabs */}
            {onTabChange && (
              <div className="flex gap-1 bg-slate-100 rounded-md p-1">
                <button
                  onClick={() => onTabChange("overview")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    activeTab === "overview"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Overview
                </button>
                <button
                  onClick={() => onTabChange("performance")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    activeTab === "performance"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  Performance
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3 flex-wrap text-xs md:text-sm">
            <div className="flex items-center gap-1.5 md:gap-2">
              <label className="text-[11px] md:text-sm text-gray-600 font-medium">
                From:
              </label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-8 md:h-9 text-xs md:text-sm w-32 md:w-40"
              />
            </div>

            <div className="flex items-center gap-1.5 md:gap-2">
              <label className="text-[11px] md:text-sm text-gray-600 font-medium">
                To:
              </label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-8 md:h-9 text-xs md:text-sm w-32 md:w-40"
              />
            </div>

            <Button
              onClick={handleApplyFilter}
              size="sm"
              className="h-8 md:h-9 text-xs md:text-sm px-3"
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
