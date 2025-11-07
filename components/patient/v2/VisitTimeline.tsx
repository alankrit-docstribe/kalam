"use client"

import { useMemo } from "react";
import { Calendar, Zap, Syringe, Stethoscope, ClipboardList, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/patient.types";

interface VisitTimelineProps {
  patient: Patient;
}

interface TimelineTask {
  id: number;
  name: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
-profile
  iconColor: string;
  iconBgColor: string;
  status: "Pending" | "Booked" | "Completed";
  statusColor: string;
  additionalInfo?: string;
}

interface TimelineEntry {
  date: string;
  doctor: string;
  department: string;
  tasksCreated: number;
  tasks: TimelineTask[];
}

const timelineData: TimelineEntry[] = [
  {
    date: "Oct 1, 2025",
    doctor: "Dr. Sarah Johnson",
    department: "Radiation Oncology",
    tasksCreated: 3,
    tasks: [
      {
        id: 1,
        name: "Radiation fraction — Fx 18 of 25 (ongoing course)",
        icon: Zap,
        iconColor: "text-purple-600",
        iconBgColor: "bg-purple-100",
        status: "Pending",
        statusColor: "bg-yellow-100 text-yellow-700 border-yellow-300"
      },
      {
        id: 2,
        name: "Weekly doctor review during RT",
        icon: Stethoscope,
        iconColor: "text-green-600",
        iconBgColor: "bg-green-100",
        status: "Pending",
        statusColor: "bg-yellow-100 text-yellow-700 border-yellow-300"
      },
      {
        id: 3,
        name: "Chemo Day (Cycle 5 / 6)",
        icon: Syringe,
        iconColor: "text-blue-600",
        iconBgColor: "bg-blue-100",
        status: "Pending",
        statusColor: "bg-yellow-100 text-yellow-700 border-yellow-300"
      }
    ]
  },
  {
    date: "Sep 28, 2025",
    doctor: "Dr. Michael Chen",
    department: "Medical Oncology",
    tasksCreated: 2,
    tasks: [
      {
        id: 1,
        name: "Chemo Day (Cycle 4 / 6)",
        icon: Syringe,
        iconColor: "text-blue-600",
        iconBgColor: "bg-blue-100",
        status: "Booked",
        statusColor: "bg-blue-100 text-blue-700 border-blue-300",
        additionalInfo: "Oct 5, 2025  ₹12,000"
      },
      {
        id: 2,
        name: "Imaging D1 — baseline (pre-treatment)",
        icon: ClipboardList,
        iconColor: "text-cyan-600",
        iconBgColor: "bg-cyan-100",
        status: "Pending",
        statusColor: "bg-yellow-100 text-yellow-700 border-yellow-300"
      }
    ]
  },
  {
    date: "Sep 15, 2025",
    doctor: "Dr. Emily Rodriguez",
    department: "Radiation Oncology",
    tasksCreated: 4,
    tasks: [
      {
        id: 1,
        name: "Radiation fraction — Fx 15 of 25",
        icon: Zap,
        iconColor: "text-purple-600",
        iconBgColor: "bg-purple-100",
        status: "Completed",
        statusColor: "bg-green-100 text-green-700 border-green-300"
      },
      {
        id: 2,
        name: "Chemo Day (Cycle 3 / 6)",
        icon: Syringe,
        iconColor: "text-blue-600",
        iconBgColor: "bg-blue-100",
        status: "Completed",
        statusColor: "bg-green-100 text-green-700 border-green-300"
      },
      {
        id: 3,
        name: "Weekly doctor review during RT",
        icon: Stethoscope,
        iconColor: "text-green-600",
        iconBgColor: "bg-green-100",
        status: "Completed",
        statusColor: "bg-green-100 text-green-700 border-green-300"
      },
      {
        id: 4,
        name: "CT Simulation (pelvis) — RT planning",
        icon: ClipboardList,
        iconColor: "text-cyan-600",
        iconBgColor: "bg-cyan-100",
        status: "Booked",
        statusColor: "bg-blue-100 text-blue-700 border-blue-300",
        additionalInfo: "Sep 20, 2025"
      }
    ]
  }
];

export function VisitTimeline({ patient }: VisitTimelineProps) {
  // Transform patient visits to timeline format
  const timelineData = useMemo((): TimelineEntry[] => {
    return patient.visits?.map((visit) => {
      // Get tasks for this visit from task_actions
      const visitTasks = patient.task_actions?.filter(
        (action) => action.visit_id === visit.visit_id
      ) || [];

      const tasks: TimelineTask[] = visitTasks.map((action, idx) => {
        // Determine icon based on action type
        let icon = ClipboardList;
        let iconColor = "text-cyan-600";
        let iconBgColor = "bg-cyan-100";

        if (action.action_type?.toLowerCase().includes("radiation")) {
          icon = Zap;
          iconColor = "text-purple-600";
          iconBgColor = "bg-purple-100";
        } else if (action.action_type?.toLowerCase().includes("chemo")) {
          icon = Syringe;
          iconColor = "text-blue-600";
          iconBgColor = "bg-blue-100";
        } else if (action.action_type?.toLowerCase().includes("doctor") || action.action_type?.toLowerCase().includes("review")) {
          icon = Stethoscope;
          iconColor = "text-green-600";
          iconBgColor = "bg-green-100";
        }

        // Determine status color
        let statusColor = "bg-yellow-100 text-yellow-700 border-yellow-300";
        let status: "Pending" | "Booked" | "Completed" = "Pending";

        if (action.status?.toLowerCase().includes("completed")) {
          status = "Completed";
          statusColor = "bg-green-100 text-green-700 border-green-300";
        } else if (action.status?.toLowerCase().includes("scheduled") || action.status?.toLowerCase().includes("booked")) {
          status = "Booked";
          statusColor = "bg-blue-100 text-blue-700 border-blue-300";
        }

        return {
          id: idx,
          name: action.title || action.description || "Untitled Task",
          icon,
          iconColor,
          iconBgColor,
          status,
          statusColor,
          additionalInfo: action.due_date
            ? new Date(action.due_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : undefined,
        };
      });

      return {
        date: visit.visit_info?.visit_date
          ? new Date(visit.visit_info.visit_date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "N/A",
        doctor: visit.visit_info?.doctor_name || "Unknown Doctor",
        department: visit.visit_info?.department || "Unknown Department",
        tasksCreated: tasks.length,
        tasks,
      };
    }) || [];
  }, [patient.visits, patient.task_actions]);

  return (
    <div className="p-3 md:p-6 space-y-4 md:space-y-6">
      {timelineData.map((entry, index) => (
        <div key={index} className="relative">
          {/* Timeline Line */}
          {index < timelineData.length - 1 && (
            <div className="absolute left-[9px] md:left-[13px] top-[40px] md:top-[48px] bottom-[-16px] md:bottom-[-24px] w-[2px] bg-slate-200" />
          )}
          
          {/* Timeline Entry */}
          <div className="relative">
            {/* Date Header */}
            <div className="flex items-start gap-2 md:gap-4 mb-3 md:mb-4">
              {/* Circle Indicator */}
              <div className="relative z-10 flex-shrink-0">
                <div className="w-5 h-5 md:w-7 md:h-7 rounded-full border-[3px] md:border-4 border-[#13538a] bg-white flex items-center justify-center">
                  <div className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#13538a]" />
                </div>
              </div>
              
              {/* Date and Doctor Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col md:flex-row md:flex-wrap md:items-center gap-1 md:gap-2 md:pt-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm md:text-base text-slate-900">{entry.date}</span>
                    <span className="text-slate-400 hidden md:inline">|</span>
                    <span className="text-xs md:text-sm text-[#13538a]">{entry.doctor}</span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap text-xs md:text-sm">
                    <span className="text-slate-400 hidden md:inline">•</span>
                    <span className="text-slate-600">{entry.department}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500">{entry.tasksCreated} tasks created</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 md:mt-0 md:absolute md:right-0 md:top-0 h-8 md:h-9 text-xs md:text-sm border-[#13538a] text-[#13538a] hover:bg-[#13538a]/5"
                >
                  <FileText className="w-3.5 h-3.5 md:w-4 md:h-4 mr-1.5 md:mr-2" />
                  Clinical Summary
                </Button>
              </div>
            </div>
            
            {/* Tasks */}
            <div className="ml-7 md:ml-11 space-y-2 md:space-y-3">
              {entry.tasks.map((task) => {
                const Icon = task.icon;
                return (
                  <div
                    key={task.id}
                    className="bg-white border rounded-lg p-3 md:p-4 hover:border-[#13538a] hover:shadow-sm transition-all cursor-pointer"
                  >
                    <div className="flex items-start md:items-center gap-2 md:gap-3">
                      {/* Task Icon */}
                      <div className={`w-8 h-8 md:w-10 md:h-10 ${task.iconBgColor} rounded flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`w-4 h-4 md:w-5 md:h-5 ${task.iconColor}`} />
                      </div>
                      
                      {/* Task Name and Info */}
                      <div className="flex-1 min-w-0">
                        <div className="text-xs md:text-sm text-slate-900 break-words">{task.name}</div>
                        {task.additionalInfo && (
                          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 flex-shrink-0" />
                            <span className="truncate">{task.additionalInfo}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Status Badge */}
                      <Badge 
                        variant="outline" 
                        className={`${task.statusColor} flex items-center gap-1 md:gap-1.5 px-2 md:px-3 py-1 flex-shrink-0 text-xs`}
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-current" />
                        <span className="hidden sm:inline">{task.status}</span>
                        <span className="sm:hidden">{task.status.charAt(0)}</span>
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
