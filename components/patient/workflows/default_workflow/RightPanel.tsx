"use client"

import { useState } from "react";
import { Calendar } from "lucide-react";
import { PrescriptionViewer } from "@/components/patient/v2/PrescriptionViewer";
import { TasksView } from "@/components/patient/v2/TasksView";
import { CalendarView } from "@/components/patient/v2/CalendarView";
import { VisitTimeline } from "@/components/patient/v2/VisitTimeline";
import type { Patient } from "@/lib/types/patient.types";

interface RightPanelProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

export function RightPanel({ patient, onPatientUpdate }: RightPanelProps) {
  const [activeTab, setActiveTab] = useState("tasks");
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Cancer workflow specific tabs
  const mainTabs = [
    { label: "Prescription", key: "prescription" },
    { label: "Tasks", key: "tasks" },
    { label: "Visit Timeline", key: "visit-timeline" },
    { label: "Call History", key: "call-history" },
    { label: "Escalation Details", key: "escalation-details" }
  ];

  return (
    <div className="flex-1 bg-gray-50 overflow-y-auto">
      {/* Main Tabs */}
      <div className="bg-white border-b px-2 md:px-6">
        <div className="flex items-center gap-1 overflow-x-auto md:overflow-x-visible scrollbar-hide">
          {mainTabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`
                  py-3 px-2 md:px-4 text-xs md:text-sm relative transition-all duration-300 ease-out whitespace-nowrap flex-shrink-0
                  ${isActive
                    ? "text-[#13538a]"
                    : "text-slate-600 hover:text-[#13538a] hover:bg-[#13538a]/5"
                  }
                `}
              >
                <span className="relative z-10">{tab.label}</span>
                <div
                  className={`
                    absolute bottom-0 left-0 right-0 h-[3px] bg-[#13538a] transition-all duration-300 ease-out
                    ${isActive ? "opacity-100 scale-x-100" : "opacity-0 scale-x-0"}
                  `}
                />
                {!isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#13538a]/30 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                )}
              </button>
            );
          })}
          <button
            onClick={() => setCalendarOpen(true)}
            className="ml-auto text-slate-400 hover:text-[#13538a] transition-colors duration-200 p-1 md:p-2 rounded-lg hover:bg-[#13538a]/5 flex-shrink-0"
          >
            <Calendar className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "prescription" && <PrescriptionViewer patient={patient} />}

        {activeTab === "tasks" && <TasksView patient={patient} onPatientUpdate={onPatientUpdate} />}

        {activeTab === "visit-timeline" && <VisitTimeline patient={patient} />}

        {activeTab === "call-history" && (
          <div className="flex items-center justify-center h-96 text-slate-500 p-6">
            Call History content will go here
          </div>
        )}

        {activeTab === "escalation-details" && (
          <div className="flex items-center justify-center h-96 text-slate-500 p-6">
            Escalation Details content will go here
          </div>
        )}
      </div>

      {/* Calendar View */}
      <CalendarView open={calendarOpen} onClose={() => setCalendarOpen(false)} />
    </div>
  );
}
