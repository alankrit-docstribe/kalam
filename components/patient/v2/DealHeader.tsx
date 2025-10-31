import * as React from "react";
import { Copy, Menu, Heart, Zap, Radiation, Droplet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { EditableFieldPopover } from "./EditableFieldPopover";
import { Button } from "@/components/ui/button";

interface DealHeaderProps {
  onMobileMenuToggle?: () => void;
}

export function DealHeader({ onMobileMenuToggle }: DealHeaderProps) {
  const [patientData, setPatientData] = React.useState({
    name: "Kshitiz Srivastava",
    ipPotential: "IP Potential",
    riskLevel: "High Risk",
    age: "32",
    gender: "Male",
    uhid: "UH2025-78356",
    number: "78356735673",
    doctor: "Dr. Sharma",
    lastVisit: "Oct 15, 2025",
    lastVisitDate: "2025-10-15",
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleFieldUpdate = (field: string, value: string) => {
    setPatientData((prev) => ({
      ...prev,
      [field]: value,
    }));
    
    // Format date for display if it's the last visit field
    if (field === "lastVisitDate") {
      const date = new Date(value);
      const formatted = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      setPatientData((prev) => ({
        ...prev,
        lastVisit: formatted,
        lastVisitDate: value,
      }));
    }
    
    toast.success(`Updated successfully`);
  };

  return (
    <div className="border-b bg-white">
      {/* Top Section */}
      <div className="px-3 md:px-6 py-3 flex items-center justify-between">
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

      {/* Care Plan Info */}
      <div className="px-3 md:px-6 pb-3 flex items-center gap-2 md:gap-3 text-xs md:text-sm overflow-x-auto md:overflow-x-visible scrollbar-hide">
        {/* Care Plan Badge */}
        <Badge variant="secondary" className="bg-[#f3e5f5] text-[#7b1fa2] hover:bg-[#f3e5f5] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Heart className="w-3.5 h-3.5" />
          CARE PLAN
        </Badge>

        {/* Radio + Chemo Badge */}
        <Badge variant="secondary" className="bg-[#e3f2fd] text-[#1976d2] hover:bg-[#e3f2fd] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Zap className="w-3.5 h-3.5" />
          Radio + Chemo
        </Badge>

        {/* Diagnosis */}
        <span className="text-slate-700 whitespace-nowrap">
          Dx: <span className="text-slate-900">Ca cervix III C1</span>
        </span>

        {/* Stage Badge */}
        <Badge variant="secondary" className="bg-[#fce4ec] text-[#c2185b] hover:bg-[#fce4ec] whitespace-nowrap px-2.5 py-1">
          Stage: <span className="ml-1">III C1</span>
        </Badge>

        {/* Fractions Badge */}
        <Badge variant="secondary" className="bg-[#fff3e0] text-[#e65100] hover:bg-[#fff3e0] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Radiation className="w-3.5 h-3.5" />
          15/25 fractions
        </Badge>

        {/* Cycle Badge */}
        <Badge variant="secondary" className="bg-[#e1f5fe] text-[#0277bd] hover:bg-[#e1f5fe] whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1">
          <Droplet className="w-3.5 h-3.5" />
          Cycle 4/6
        </Badge>
      </div>
    </div>
  );
}
