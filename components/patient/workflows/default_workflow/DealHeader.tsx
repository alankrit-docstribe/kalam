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
}

export function DealHeader({ patient, onMobileMenuToggle }: DealHeaderProps) {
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

  const handleFieldUpdate = (field: string, value: string) => {
    setPatientData((prev) => ({
      ...prev,
      [field]: value,
    }));
    toast.success(`Updated successfully`);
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

          {/* IP Potential Badge - Default workflow shows this */}
          <EditableFieldPopover
            title="Change IP Potential"
            label="IP Potential"
            value={patientData.ipPotential}
            fieldType="select"
            options={["IP Potential", "OP Potential", "Emergency", "Regular"]}
            onSave={(value) => handleFieldUpdate("ipPotential", value)}
          >
            <Badge variant="secondary" className="bg-[#e3f2fd] text-[#13538a] hover:bg-[#e3f2fd] text-xs">
              {patientData.ipPotential}
            </Badge>
          </EditableFieldPopover>

          {/* Risk Level Badge */}
          <EditableFieldPopover
            title="Change Risk Level"
            label="Risk Level"
            value={patientData.riskLevel}
            fieldType="select"
            options={["High Risk", "Medium Risk", "Low Risk", "No Risk"]}
            onSave={(value) => handleFieldUpdate("riskLevel", value)}
          >
            <Badge variant="secondary" className="bg-[#ffebee] text-[#d32f2f] hover:bg-[#ffebee] text-xs">
              {patientData.riskLevel}
            </Badge>
          </EditableFieldPopover>
        </div>
      </div>
    </div>
  );
}
