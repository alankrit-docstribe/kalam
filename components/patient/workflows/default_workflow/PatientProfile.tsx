"use client"

import { useState } from "react";
import type { Patient } from "@/lib/types/patient.types";
import { SharedPatientHeader } from "@/components/patient/workflows/shared/SharedPatientHeader";
import { SharedPatientOverviewSheet } from "@/components/patient/workflows/shared/SharedPatientOverviewSheet";
import { SharedTasksView } from "@/components/patient/workflows/shared/SharedTasksView";
import { PrescriptionViewer } from "@/components/patient/v2/PrescriptionViewer";
import { CallHistoryWrapper } from "@/components/patient/workflows/default_workflow/CallHistoryWrapper";
import { DesktopTopNav } from "@/components/patient/workflows/shared/DesktopTopNav";
import { DesktopSidebar } from "@/components/patient/workflows/shared/DesktopSidebar";
import { DesktopPatientDetailsPanel } from "@/components/patient/workflows/shared/DesktopPatientDetailsPanel";
import { 
  Phone, 
  Plus, 
  MessageCircle, 
  BarChart3, 
  MoreHorizontal, 
  Upload, 
  ClipboardList, 
  ChevronRight, 
  Copy,
  Edit2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddTaskDrawer } from "@/components/patient/v2/AddTaskDrawer";
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PatientProfileProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

export function PatientProfile({ patient, onPatientUpdate }: PatientProfileProps) {
  const [activeTab, setActiveTab] = useState("tasks");
  const [addTaskDrawerOpen, setAddTaskDrawerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const tabs = [
    { label: "Prescription", key: "prescription" },
    { label: "Tasks", key: "tasks" },
    { label: "Call History", key: "call-history" }
  ];

  const patientData = {
    name: patient.phi?.name || "Unknown",
    age: patient.phi?.age || "N/A",
    gender: patient.phi?.gender || "N/A",
    clientUhid: patient.client_uhid || patient.uhid || "N/A",
    phone: patient.phi?.phone || "N/A",
    clinicalSummary: patient.clinical_summary?.summary_note 
      ? [patient.clinical_summary.summary_note] 
      : patient.clinical_summary?.ip_potential?.clinical_note
        ? [patient.clinical_summary.ip_potential.clinical_note]
        : [],
    symptoms: patient.clinical_summary?.clinical_condition?.possible_symptoms?.flatMap(s => s.symptoms) || [],
    riskFactors: patient.clinical_summary?.clinical_condition?.risk_factors || [],
    uploadedBy: patient.uploaded_by || "Unknown",
    assignedTo: patient.agent_worked_status || "Unassigned",
    department: patient.last_visit?.department || "Unknown",
    doctor: patient.last_visit?.doctor_name || "Unknown",
    lastVisit: patient.last_visit?.visit_date || "N/A",
    riskLevel: "High", // Placeholder
    ipPotential: true, // Placeholder
    careTags: [
      "Postmenopausal Bleeding",
      "High Risk",
      "Chronic Illness",
      "Surgery Planned",
    ], // Placeholder
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 lg:flex-row">
      {/* Desktop Top Navigation Bar */}
      <DesktopTopNav />

      {/* Desktop Left Sidebar Navigation */}
      <DesktopSidebar />

      {/* Desktop Patient Details Panel (Left Side) */}
      <DesktopPatientDetailsPanel patient={patient} />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-20 lg:pb-0 lg:pt-14 lg:pl-[22rem]">
        {/* Mobile Header (Visible only on mobile) */}
        <div className="lg:hidden">
           <SharedPatientHeader 
            patient={patient} 
            onPatientUpdate={onPatientUpdate} 
            onOpenSidebar={() => setSidebarOpen(true)}
          />
        </div>

        {/* Desktop: Care Tags & Clinical Info Header */}
        <div className="hidden lg:flex flex-col gap-3 mx-6 mt-6 mb-4 p-3 bg-white rounded-lg border border-gray-200">
            {/* Care Tags Section */}
            <div className="flex items-center gap-2 border border-gray-200 rounded-md p-2">        
              <span className="text-gray-900 font-medium text-sm whitespace-nowrap">
                Care Tags:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {patientData.careTags.map((tag, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 font-medium text-xs"
                  >
                    {tag}
                  </Badge>
                ))}
                {patientData.ipPotential && (
                  <Badge
                    variant="outline"
                    className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50 font-semibold text-xs"
                  >
                    IP Potential
                  </Badge>
                )}
              </div>
            </div>

            {/* Clinical Info Section */}
            <div className="flex items-center gap-2 border border-gray-200 rounded-md p-2">        
              <span className="text-gray-900 font-medium text-sm whitespace-nowrap">
                Clinical Info:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 font-medium text-xs"
                >
                  {patientData.age}-year-old {patientData.gender.toLowerCase()}
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 font-medium text-xs"
                >
                  Diabetes & dyslipidemia
                </Badge>
              </div>
            </div>
        </div>

        {/* Tabs */}
        <div className="bg-white mx-3 mt-1.5 border-b border-gray-300 lg:mx-6 lg:mt-0 lg:bg-white relative">
          <div className="flex overflow-x-auto gap-1 scrollbar-hide">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "py-3 px-6 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap",  
                    isActive
                      ? "text-white border-[#1e3a5f] bg-[#1e3a5f] rounded-t-lg"
                      : "text-gray-500 border-transparent bg-transparent hover:text-gray-700",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 lg:px-6">
          {activeTab === "prescription" && <PrescriptionViewer patient={patient} />}
          
          {activeTab === "tasks" && (
            <SharedTasksView patient={patient} onPatientUpdate={onPatientUpdate} />
          )}
          
          {activeTab === "call-history" && <CallHistoryWrapper patient={patient} />}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-40">
        {/* WhatsApp Button */}
        <button
          onClick={() => {
            const whatsappUrl = `https://wa.me/${patientData.phone}`;
            window.open(whatsappUrl, '_blank');
            toast.success('Opening WhatsApp...');
          }}
          className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#128C7E] shadow-lg flex items-center justify-center transition-all hover:scale-110"       
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </button>

        {/* Phone Button */}
        <button
          onClick={() => toast.info("Call feature coming soon")}
          className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 shadow-lg flex items-center justify-center transition-all hover:scale-110"   
        >
          <Phone className="w-6 h-6 text-white" />
        </button>

        {/* Add Button */}
        <button
          onClick={() => setAddTaskDrawerOpen(true)}
          className="w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg flex items-center justify-center transition-all hover:scale-110"
        >
          <Plus className="w-6 h-6 text-white" />
        </button>
      </div>

      <SharedPatientOverviewSheet 
        open={sidebarOpen} 
        onOpenChange={setSidebarOpen} 
        patient={patient} 
      />

      <AddTaskDrawer
        open={addTaskDrawerOpen}
        onClose={() => setAddTaskDrawerOpen(false)}
        patientId={patient.patient_id}
        onTaskCreated={onPatientUpdate}
      />
    </div>
  );
}
