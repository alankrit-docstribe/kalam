"use client"

import * as React from "react";
import { Menu } from "lucide-react";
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
    ipPotential: "IP Potential",
    riskLevel: patient.clinical_summary?.patient_profile?.risk_category || "Unknown",
  });

  // Update local state when patient prop changes
  React.useEffect(() => {
    setPatientData({
      name: patient.phi.name || "Unknown",
      ipPotential: "IP Potential",
      riskLevel: patient.clinical_summary?.patient_profile?.risk_category || "Unknown",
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

          {/* IP Potential Badge - Read Only */}
          <Badge variant="secondary" className="bg-[#e3f2fd] text-[#13538a] hover:bg-[#e3f2fd] text-xs">
            {patientData.ipPotential}
          </Badge>

          {/* Risk Level Badge - Read Only */}
          <Badge variant="secondary" className="bg-[#ffebee] text-[#d32f2f] hover:bg-[#ffebee] text-xs">
            {patientData.riskLevel}
          </Badge>
        </div>
      </div>
    </div>
  );
}
