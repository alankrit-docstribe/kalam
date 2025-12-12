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
  const doctorName = patient.last_visit?.doctor_name || "Unassigned";
  const department = patient.last_visit?.department || "Obstetrics & Gynaecology";

  return (
    <div className="mx-3 mb-2 p-3 bg-white rounded-lg border border-gray-200 lg:mx-6 lg:mt-6 mt-4">
      {/* Mobile: Header Row with Name and Icon */}
      <div className="flex items-start justify-between mb-1.5 lg:hidden">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <EditableFieldPopover
              title="Change Patient Name"
              label="Patient Name"
              value={formatPatientName(patient.phi.name)}
              fieldType="text"
              onSave={handleNameUpdate}
            >
              <h2 className="text-gray-900 font-bold text-xl cursor-pointer hover:text-gray-700 flex items-center gap-2">
                {formatPatientName(patient.phi.name)}
                <Edit2 className="w-4 h-4 text-gray-500" />
              </h2>
            </EditableFieldPopover>
          </div>
          {/* Age, Gender and Tags in same line */}
          <div className="flex items-center gap-2 flex-wrap mt-1">
            <div className="text-sm text-gray-900">
              <span className="font-semibold">{patient.phi.age || "N/A"}Y</span>
              <span className="mx-1">•</span>
              <span className="font-semibold">{patient.phi.gender || "Unknown"}</span>
            </div>
            {riskCategory && (
              <Badge className="bg-red-100 text-red-700 border border-red-300 hover:bg-red-100 font-semibold text-[10px] px-2 py-0.5">
                {riskCategory} Risk
              </Badge>
            )}
            {ipPotentialFlag && (
              <Badge className="bg-green-100 text-green-700 border border-green-300 hover:bg-green-100 font-semibold text-[10px] px-2 py-0.5">
                IP Potential
              </Badge>
            )}
          </div>
        </div>
        <Button
          onClick={onOpenSidebar}
          size="sm"
          className="text-xs font-semibold bg-[#1e3a5f] hover:bg-[#152d47] text-white px-6"
        >
          More
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
      </div>

      {/* Mobile Only: Patient Info Grid */}
      <Separator className="my-1.5 lg:hidden" />

      <div className="grid grid-cols-2 gap-3 text-sm lg:hidden">
        {/* Row 1 */}
        <div className="flex flex-col">
          <span className="text-[#1e3a5f] font-medium mb-1">
            Phone Number:
          </span>
          <div className="flex items-center gap-2">
            <span className="text-gray-900 font-semibold">
              {patient.phi.phone || "N/A"}
            </span>
            <button
              onClick={handleCopyPhone}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-[#1e3a5f]" />
            </button>
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-[#1e3a5f] font-medium mb-1">
            Last Visit:
          </span>
          <span className="text-gray-900 font-semibold">
            {formattedDate}
          </span>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col">
          <span className="text-[#1e3a5f] font-medium mb-1">
            Department:
          </span>
          <span className="text-gray-900">
            {department}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="text-[#1e3a5f] font-medium mb-1">
            Doctor:
          </span>
          <span className="text-gray-900 font-semibold">
            {doctorName.replace(/^Dr\.?\s*/i, 'Dr ')}
          </span>
        </div>
      </div>
    </div>
  );
}
