"use client"

import * as React from "react";
import { Menu, Heart, Zap, Radiation, Droplet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { EditableFieldPopover } from "@/components/patient/v2/EditableFieldPopover";
import { Button } from "@/components/ui/button";
import type { Patient } from "@/lib/types/patient.types";

interface DealHeaderProps {
  patient: Patient;
  onMobileMenuToggle?: () => void;
  onPatientUpdate?: () => Promise<void>;
}

export function DealHeader({ patient, onMobileMenuToggle, onPatientUpdate }: DealHeaderProps) {
  // Initialize patient data from API
  const [patientData, setPatientData] = React.useState({
    name: patient.phi.name || "Unknown",
    riskLevel: patient.clinical_summary?.risk_category || "Unknown",
    stage: patient.clinical_summary?.stage || "III C1",
    fraction: patient.clinical_summary?.fraction || "15/25 fractions",
    cycle: patient.clinical_summary?.cycle || "4/6",
  });

  // Update local state when patient prop changes
  React.useEffect(() => {
    setPatientData({
      name: patient.phi.name || "Unknown",
      riskLevel: patient.clinical_summary?.risk_category || "Unknown",
      stage: patient.clinical_summary?.stage || "III C1",
      fraction: patient.clinical_summary?.fraction || "15/25 fractions",
      cycle: patient.clinical_summary?.cycle || "4/6",
    });
  }, [patient]);

  const handleFieldUpdate = async (field: string, value: string) => {
    // Only allow name to be updated via API
    if (field === "name") {
      // Store the previous value for rollback
      const previousValue = patientData.name;

      // Optimistically update the UI first
      setPatientData((prev) => ({
        ...prev,
        [field]: value,
      }));

      try {
        const { updatePatientProfile } = await import("@/lib/services/patient.service");

        const response = await updatePatientProfile(patient.patient_id, {
          name: value,
        });

        if (response.success) {
          toast.success(`Name updated successfully`);

          // Refetch patient data from server to sync with backend
          if (onPatientUpdate) {
            await onPatientUpdate();
          }
        } else {
          // If API returns unsuccessful, revert the change
          setPatientData((prev) => ({
            ...prev,
            [field]: previousValue,
          }));
          toast.error("Failed to update name. Please try again.");
        }
      } catch (error) {
        // Revert the optimistic update on error
        setPatientData((prev) => ({
          ...prev,
          [field]: previousValue,
        }));
        console.error("Failed to update field:", error);
        toast.error("Failed to update name. Please try again.");
      }
    } else {
      // For other fields, just update local state (not sent to API)
      setPatientData((prev) => ({
        ...prev,
        [field]: value,
      }));
      toast.success(`Updated successfully`);
    }
  };

  return (
    <div className="border-b bg-white">
      {/* Top Section */}
      <div className="px-3 md:px-6 py-3 md:-mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-3 flex-wrap">
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden flex-shrink-0"
            onClick={onMobileMenuToggle}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <EditableFieldPopover
            title="Change Patient Name"
            label="Patient Name"
            value={patientData.name}
            fieldType="text"
            onSave={(value) => handleFieldUpdate("name", value)}
          >
            <h1 className="text-base md:text-xl truncate max-w-[150px] sm:max-w-none">{patientData.name}</h1>
          </EditableFieldPopover>

          {/* Risk Level Badge - Read Only */}
          {patient.clinical_summary?.risk_category && (
            <Badge variant="secondary" className="bg-[#ffebee] text-[#d32f2f] hover:bg-[#ffebee] text-xs">
              {patientData.riskLevel}
            </Badge>
          )}
        </div>
      </div>

      {/* Care Plan Info - Cancer Workflow Specific */}
      <div className="px-3 md:px-6 pb-3 flex items-center gap-2 md:gap-3 text-xs md:text-sm overflow-x-auto md:overflow-x-visible scrollbar-hide">
        {/* Care Plan Badge */}
        <Badge variant="secondary" className="bg-[#f3e5f5] text-[#7b1fa2] hover:bg-[#f3e5f5] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Heart className="w-3.5 h-3.5" />
          Care Plan:
        </Badge>

        {/* Treatment Type Badge - Radio + Chemo */}
        <Badge variant="secondary" className="bg-[#e3f2fd] text-[#1976d2] hover:bg-[#e3f2fd] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Zap className="w-3.5 h-3.5" />
          {patient.clinical_summary?.patient_profile?.care_pathway || "Radio + Chemo"}
        </Badge>

        {/* Diagnosis */}
        <span className="text-slate-700 whitespace-nowrap">
          Disease: <span className="text-slate-900">{patient.clinical_summary?.patient_profile?.primary_diagnosis || "Ca cervix III C1"}</span>
        </span>

        {/* Stage Badge */}
        <Badge variant="secondary" className="bg-[#fce4ec] text-[#c2185b] hover:bg-[#fce4ec] whitespace-nowrap px-2.5 py-1">
          Stage: <span className="ml-1">{patientData.stage}</span>
        </Badge>

        {/* Fractions Badge */}
        <Badge variant="secondary" className="bg-[#fff3e0] text-[#e65100] hover:bg-[#fff3e0] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Radiation className="w-3.5 h-3.5" />
          {patientData.fraction}
        </Badge>

        {/* Cycle Badge */}
        <Badge variant="secondary" className="bg-[#e1f5fe] text-[#0277bd] hover:bg-[#e1f5fe] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Droplet className="w-3.5 h-3.5" />
          {patientData.cycle}
        </Badge>
      </div>
    </div>
  );
}
