"use client";

import { Edit2, Copy, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import type { Patient } from "@/lib/types/patient.types";

interface DesktopPatientDetailsPanelProps {
  patient: Patient;
}

export function DesktopPatientDetailsPanel({ patient }: DesktopPatientDetailsPanelProps) {
  const patientData = {
    name: patient.phi?.name || "Unknown",
    age: patient.phi?.age || "N/A",
    gender: patient.phi?.gender || "N/A",
    clientUhid: patient.client_uhid || patient.uhid || "N/A",
    phone: patient.phi?.phone || "N/A",
    doctor: patient.last_visit?.doctor_name || "Unknown",
    department: patient.last_visit?.department || "Unknown",
    lastVisit: patient.last_visit?.visit_date || "N/A",
    followUpDate: "N/A", // Need to derive this if available
    uploadedBy: patient.uploaded_by || "Unknown",
    assignedTo: patient.agent_worked_status || "Unassigned",
    clinicalSummary: patient.clinical_summary?.summary_note ? [patient.clinical_summary.summary_note] : [],
    symptoms: patient.clinical_summary?.clinical_condition?.possible_symptoms?.flatMap(s => s.symptoms) || [],
    riskFactors: patient.clinical_summary?.clinical_condition?.risk_factors || [],
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="hidden lg:block fixed left-16 top-14 bottom-0 w-72 bg-gradient-to-br from-gray-50 to-white border-r border-gray-200 overflow-y-auto shadow-lg custom-scrollbar">
      {/* Header with gradient */}
      <div className="sticky top-0 z-10 bg-gradient-to-r from-[#1e3a5f] to-[#2d5a8c] p-4 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-bold">Patient Overview</h2>
          <button className="p-1.5 hover:bg-white/20 rounded-md transition-colors">
            <Edit2 className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="text-white/90 text-xs">Complete medical profile & history</div>
      </div>

      <div className="p-4 space-y-4">
        {/* Patient Identity Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="mb-3">
            <h3 className="font-bold text-gray-900">{patientData.name}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-600 mt-0.5">
              <span className="font-semibold">{patientData.age}Y</span>
              <span>•</span>
              <span className="font-semibold">{patientData.gender}</span>
            </div>
          </div>

          {/* Phone and Client UHID */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2.5 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#1e3a5f] font-semibold">Client UHID:</span>
                  <span className="text-xs font-semibold text-gray-900 truncate max-w-[60px]" title={patientData.clientUhid}>{patientData.clientUhid}</span>
                </div>
                <button onClick={() => copyToClipboard(patientData.clientUhid)} className="p-1 hover:bg-gray-100 rounded transition-colors">
                  <Copy className="w-3.5 h-3.5 text-[#1e3a5f]" />
                </button>
              </div>
            </div>

            <div className="rounded-lg p-2.5 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#1e3a5f] font-semibold">Phone:</span>
                  <span className="text-xs font-semibold text-gray-900 truncate max-w-[60px]" title={patientData.phone}>{patientData.phone}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Phone className="w-3.5 h-3.5 text-[#1e3a5f]" />
                  </button>
                  <button onClick={() => copyToClipboard(patientData.phone)} className="p-1 hover:bg-gray-100 rounded transition-colors">
                    <Copy className="w-3.5 h-3.5 text-[#1e3a5f]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Medical & Visit Info Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2">
            <div><div className="text-[10px] text-gray-500 font-semibold">Age Gender</div></div>
            <div><div className="text-[10px] text-gray-500 font-semibold">Doctor Name</div></div>
            <div><div className="text-sm font-semibold text-[#1e3a5f]">{patientData.age} {patientData.gender}</div></div>
            <div><div className="text-sm font-semibold text-gray-900 truncate" title={patientData.doctor}>{patientData.doctor}</div></div>
            <div className="col-span-2 border-t border-gray-200 my-2"></div>
            <div><div className="text-[10px] text-gray-500 font-semibold">Last Visit</div></div>
            <div><div className="text-[10px] text-gray-500 font-semibold">Follow Up</div></div>
            <div><div className="text-sm font-semibold text-[#1e3a5f]">{patientData.lastVisit}</div></div>
            <div><div className="text-sm font-semibold text-[#1e3a5f]">{patientData.followUpDate}</div></div>
            <div className="col-span-2 border-t border-gray-200 my-2"></div>
            <div className="col-span-2">
              <div className="text-[10px] text-gray-500 font-semibold mb-1">Department</div>
              <div className="text-sm font-semibold text-gray-900">{patientData.department}</div>
            </div>
          </div>
        </div>

        {/* Assignment Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3">Assignment</h3>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">Uploaded By</div>
              <div className="text-xs font-semibold text-gray-900">{patientData.uploadedBy}</div>
            </div>
            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-600">Assigned To</div>
              <div className="text-xs font-semibold text-gray-900">{patientData.assignedTo}</div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Possible Symptoms */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3">Possible Symptoms</h3>
          <div className="flex flex-wrap gap-1.5">
            {patientData.symptoms.length > 0 ? (
              patientData.symptoms.map((symptom, idx) => (
                <Badge key={idx} variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 font-medium text-xs">
                  {symptom}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-orange-600 bg-orange-50 px-3 py-1.5 rounded-md border border-orange-200">No acute symptoms reported</p>
            )}
          </div>
        </div>

        {/* Risk Factors */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3">Risk Factors</h3>
          <div className="flex flex-wrap gap-1.5">
            {patientData.riskFactors.map((factor, idx) => (
              <Badge key={idx} variant="outline" className="bg-red-50 text-red-700 border-red-200 font-medium text-xs">
                {factor}
              </Badge>
            ))}
          </div>
        </div>

        {/* Clinical Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-bold text-gray-900 mb-3">Clinical Summary</h3>
          <ul className="text-xs text-gray-700 leading-relaxed space-y-1.5 list-disc pl-4">
            {patientData.clinicalSummary.map((summary, idx) => (
              <li key={idx}>{summary}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
