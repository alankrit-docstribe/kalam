import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetClose
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Copy, Phone, X } from "lucide-react";
import { toast } from "sonner";
import type { Patient } from "@/lib/types/patient.types";

interface SharedPatientOverviewSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: Patient;
}

export function SharedPatientOverviewSheet({ 
  open, 
  onOpenChange, 
  patient 
}: SharedPatientOverviewSheetProps) {
  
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
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:w-[400px] p-0 overflow-y-auto bg-gray-50 border-l border-gray-200"
      >
        {/* Header */}
        <SheetHeader className="px-4 py-3 bg-[#1e3a5f] flex flex-row items-center justify-between space-y-0 sticky top-0 z-10">
          <SheetTitle className="text-white font-bold text-lg">
            Patient Overview
          </SheetTitle>
          <SheetClose className="rounded-full p-1 hover:bg-white/20 transition-colors text-white">
            <X className="w-5 h-5" />
            <span className="sr-only">Close</span>
          </SheetClose>
        </SheetHeader>

        <div className="p-4 space-y-4">
          {/* Patient Identity Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="mb-4">
              <h3 className="font-bold text-gray-900 text-lg">
                {patientData.name}
              </h3>
              <div className="text-sm text-gray-600 mt-1">
                {patientData.age} Years • {patientData.gender}
              </div>
            </div>

            <div className="space-y-3">
              {/* UHID Row */}
              <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    UHID:
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {patientData.clientUhid}
                  </span>
                </div>
                <button
                  onClick={() => copyToClipboard(patientData.clientUhid)}
                  className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-500"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              {/* Phone Row */}
              <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Phone:
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {patientData.phone}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => window.open(`tel:${patientData.phone}`)}
                    className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-500"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => copyToClipboard(patientData.phone)}
                    className="p-1.5 hover:bg-gray-200 rounded-md transition-colors text-gray-500"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Intelligence Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-bold text-gray-900 mb-3 text-base">
              Clinical Intelligence
            </h3>

            {/* Clinical Summary */}
            <div className="mb-4">
              <ul className="text-sm text-gray-700 leading-relaxed space-y-2 list-disc pl-4 marker:text-gray-400">
                {patientData.clinicalSummary.length > 0 ? (
                  patientData.clinicalSummary.map((summary, idx) => (
                    <li key={idx}>{summary}</li>
                  ))
                ) : (
                  <li className="text-gray-500 italic list-none -ml-4">No clinical summary available</li>
                )}
              </ul>
            </div>

            <Separator className="my-3" />

            {/* Possible Symptoms */}
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                Possible Symptoms
              </h4>
              <div className="flex flex-wrap gap-2">
                {patientData.symptoms.length > 0 ? (
                  patientData.symptoms.map((symptom, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="bg-orange-50 text-orange-700 border-orange-200 font-medium hover:bg-orange-100"
                    >
                      {symptom}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-gray-500 italic">None recorded</span>
                )}
              </div>
            </div>

            <Separator className="my-3" />

            {/* Risk Factors */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2 text-sm">
                Risk Factors
              </h4>
              <div className="flex flex-wrap gap-2">
                {patientData.riskFactors.length > 0 ? (
                  patientData.riskFactors.map((factor, idx) => (
                    <Badge
                      key={idx}
                      variant="outline"
                      className="bg-red-50 text-red-700 border-red-200 font-medium hover:bg-red-100"
                    >
                      {factor}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-gray-500 italic">None recorded</span>
                )}
              </div>
            </div>
          </div>

          {/* Worked By Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-bold text-gray-900 mb-3 text-base">
              Worked By
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Uploaded By
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {patientData.uploadedBy}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Assigned To
                </div>
                <div className="text-sm font-semibold text-gray-900">
                  {patientData.assignedTo}
                </div>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
