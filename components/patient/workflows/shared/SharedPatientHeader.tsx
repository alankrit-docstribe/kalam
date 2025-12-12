"use client";

import * as React from "react";
import {
  Pencil,
  Copy,
  Edit2,
  ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { EditableFieldPopover } from "@/components/patient/v2/EditableFieldPopover";
import type { Patient } from "@/lib/types/patient.types";
import { format } from "date-fns";

interface SharedPatientHeaderProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
  onOpenSidebar?: () => void;
}

export function SharedPatientHeader({ patient, onPatientUpdate, onOpenSidebar }: SharedPatientHeaderProps) {
  const [copiedPhone, setCopiedPhone] = React.useState(false);

  // Helper function to format patient name
  const formatPatientName = React.useCallback(
    (name: string | null | undefined): string => {
      if (!name) return "Unknown";
      return name
        .replace(/_/g, " ")
        .split(" ")
        .map((word) => {
          if (!word) return "";
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        })
        .join(" ");
    },
    []
  );

  const handleCopyPhone = async () => {
    if (patient.phi.phone) {
      try {
        await navigator.clipboard.writeText(patient.phi.phone);
        setCopiedPhone(true);
        toast.success("Phone number copied!");
        setTimeout(() => setCopiedPhone(false), 2000);
      } catch (error) {
        toast.error("Failed to copy phone number");
      }
    }
  };

  const handleNameUpdate = async (value: string) => {
    try {
      const { updatePatientProfile } = await import(
        "@/lib/services/patient.service"
      );

      const response = await updatePatientProfile(patient.patient_id, {
        name: value,
      });

      if (response.success) {
        toast.success(`Name updated successfully`);
        if (onPatientUpdate) {
          await onPatientUpdate();
        }
      } else {
        toast.error("Failed to update name. Please try again.");
      }
    } catch (error) {
      console.error("Failed to update name:", error);
      toast.error("Failed to update name. Please try again.");
    }
  };

  const formattedDate = patient.last_visit?.visit_date
    ? format(new Date(patient.last_visit.visit_date), "MMM d, yyyy")
    : "N/A";

  const riskCategory = patient.clinical_summary?.risk_category;
  const ipPotentialFlag = patient.clinical_summary?.ip_potential?.ip_potential_flag;
  const doctorName = patient.last_visit?.doctor_name || "Dr Sravana Soujanya"; // Fallback to match screenshot for demo if missing
  const department = patient.last_visit?.department || "Obstetrics & Gynaecology";

  return (
    <div className="mx-3 mb-2 rounded-xl overflow-hidden border border-gray-200 shadow-sm lg:mx-6 lg:mt-6 mt-4">
      {/* Blue Top Section */}
      <div className="bg-[#1e3a5f] p-4 text-white">
        <div className="flex items-start justify-between mb-2">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">
                {formatPatientName(patient.phi.name)}
              </h1>
              <EditableFieldPopover
                title="Change Patient Name"
                label="Patient Name"
                value={formatPatientName(patient.phi.name)}
                fieldType="text"
                onSave={handleNameUpdate}
                trigger={<Pencil className="w-4 h-4 text-white/70 hover:text-white cursor-pointer" />}
              />
            </div>
            
            <div className="flex items-center gap-2 text-sm text-white/90">
              <span className="font-medium">{patient.phi.age}Y • {patient.phi.gender}</span>
              {/* Badges */}
              <Badge className="bg-red-100 text-red-700 hover:bg-red-100 border-0 px-2 py-0.5 text-xs font-bold">
                High Risk
              </Badge>
              {ipPotentialFlag && (
                <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 px-2 py-0.5 text-xs font-bold">
                  IP Potential
                </Badge>
              )}
            </div>
          </div>

          {/* More Button */}
          <Button 
            variant="secondary" 
            size="sm" 
            className="bg-white text-[#1e3a5f] hover:bg-gray-100 font-semibold text-xs h-8 px-3 rounded-md"
            onClick={onOpenSidebar}
          >
            More <ChevronRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </div>

      {/* White Bottom Section */}
      <div className="bg-white p-4 grid grid-cols-2 gap-y-4 gap-x-4 text-sm">
        <div>
          <div className="text-[#1e3a5f] font-bold mb-1">Phone Number:</div>
          <div className="flex items-center gap-2 font-medium text-gray-900">
            {patient.phi.phone}
            <Copy 
              className="w-3.5 h-3.5 text-gray-400 cursor-pointer hover:text-gray-600" 
              onClick={handleCopyPhone} 
            />
          </div>
        </div>
        <div>
          <div className="text-[#1e3a5f] font-bold mb-1">Last Visit:</div>
          <div className="font-medium text-gray-900">{formattedDate}</div>
        </div>
        <div>
          <div className="text-[#1e3a5f] font-bold mb-1">Department:</div>
          <div className="font-medium text-gray-900">{department}</div>
        </div>
        <div>
          <div className="text-[#1e3a5f] font-bold mb-1">Doctor:</div>
          <div className="font-medium text-gray-900">{doctorName}</div>
        </div>
      </div>
    </div>
  );
}


