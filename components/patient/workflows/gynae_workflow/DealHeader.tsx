"use client";

import * as React from "react";
import {
  Menu,
  Heart,
  Zap,
  Radiation,
  Droplet,
  BedDouble,
  AlertTriangle,
  Copy,
  Check,
  Baby,
  Calendar,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { EditableFieldPopover } from "@/components/patient/v2/EditableFieldPopover";
import { Button } from "@/components/ui/button";
import type { CarePlanFilters, Patient } from "@/lib/types/patient.types";

interface DealHeaderProps {
  patient: Patient;
  onMobileMenuToggle?: () => void;
  onPatientUpdate?: () => Promise<void>;
}

const CARE_PLAN_NUMERIC_FIELDS: Array<keyof CarePlanFilters> = [
  "emp",
  "gravida",
  "para",
  "live",
  "abortion",
  "death",
];

const CARE_PLAN_FIELD_LABELS: Record<keyof CarePlanFilters, string> = {
  edd: "EDD",
  lmp: "LMP",
  gravida: "Gravida",
  para: "Para",
  live: "Live",
  abortion: "Abortion",
  death: "Death",
  emp: "EMP",
  pregnancy_confirmed: "Pregnancy confirmation",
};

export function DealHeader({ patient, onMobileMenuToggle }: DealHeaderProps) {
  const [copiedPhone, setCopiedPhone] = React.useState(false);

  // Helper function to format text to title case and remove underscores (keep plus signs)
  const formatToTitleCase = React.useCallback(
    (text: string | null | undefined): string => {
      if (!text) return "";
      // Split by underscore, then process each part (which may contain plus signs)
      return text
        .split("_")
        .map((part) => {
          // For each part, split by plus sign, capitalize each word, then rejoin with +
          return part
            .split("+")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join("+");
        })
        .join(" ");
    },
    []
  );

  // Helper function to format patient name (title case, handle underscores/special chars)
  const formatPatientName = React.useCallback(
    (name: string | null | undefined): string => {
      if (!name) return "Unknown";
      // Replace underscores with spaces, then convert to title case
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

  // Copy phone number to clipboard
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

  // Helper function to check if value is valid (not null, undefined, "N/A", "Unknown", etc.)
  const isValidValue = React.useCallback(
    (value: string | number | boolean | null | undefined): boolean => {
      if (value === null || value === undefined) return false;
      if (typeof value === "number") return true; // Numbers are always valid if not null
      if (typeof value === "boolean") return true; // Booleans are always valid
      if (typeof value !== "string") return false;
      const normalizedValue = value.toLowerCase().trim();
      return (
        normalizedValue !== "n/a" &&
        normalizedValue !== "na" &&
        normalizedValue !== "unknown" &&
        !normalizedValue.startsWith("unknown ")
      );
    },
    []
  );

  // Initialize patient data from API
  const [patientData, setPatientData] = React.useState({
    name: formatPatientName(patient.phi.name),
    riskLevel: patient.clinical_summary?.risk_category || "Unknown",
    stage: patient.clinical_summary?.stage || null,
    fraction: patient.clinical_summary?.fraction || null,
    cycle: patient.clinical_summary?.cycle || null,
  });
  const [carePlanData, setCarePlanData] = React.useState<
    Partial<CarePlanFilters>
  >(patient.care_plan_filters ? { ...patient.care_plan_filters } : {});

  // Get clinical flags
  const ipPotentialFlag =
    patient.clinical_summary?.ip_potential?.ip_potential_flag;
  const riskCategory = patient.clinical_summary?.anc_risk?.risk_category;
  const careGapFlag =
    patient.clinical_summary?.care_gaps_present?.care_gap_flag;
  const hasChronicDisease =
    patient.clinical_summary?.chronic_flag?.has_chronic_disease;
  const hasMultipleChronicDisease =
    patient.clinical_summary?.chronic_flag?.has_multiple_chronic_disease;
  const hasCareTags =
    careGapFlag || hasChronicDisease || hasMultipleChronicDisease;

  const trimesterFlag = patient?.clinical_summary?.pregnancy_dating?.trimester;
  const hasObstetricsTask = (patient.task_actions ?? []).some(
    (action) => (action.action_type || "").toLowerCase() === "obstetrics"
  );

  // Update local state when patient prop changes
  React.useEffect(() => {
    setPatientData({
      name: formatPatientName(patient.phi.name),
      riskLevel: patient.clinical_summary?.risk_category || "Unknown",
      stage: patient.clinical_summary?.stage || null,
      fraction: patient.clinical_summary?.fraction || null,
      cycle: patient.clinical_summary?.cycle || null,
    });
    setCarePlanData(
      patient.care_plan_filters ? { ...patient.care_plan_filters } : {}
    );
  }, [patient, formatPatientName]);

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
        const { updatePatientProfile } = await import(
          "@/lib/services/patient.service"
        );

        const response = await updatePatientProfile(patient.patient_id, {
          name: value,
        });

        if (response.success) {
          toast.success(`Name updated successfully`);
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

  const parseCarePlanFieldValue = (
    field: keyof CarePlanFilters,
    value: string
  ): CarePlanFilters[keyof CarePlanFilters] | null => {
    const trimmedValue = value.trim();

    if (field === "pregnancy_confirmed") {
      if (!trimmedValue) return null;
      const normalized = trimmedValue.toLowerCase();
      if (normalized === "yes" || normalized === "true") return true;
      if (normalized === "no" || normalized === "false") return false;
      return null;
    }

    if (CARE_PLAN_NUMERIC_FIELDS.includes(field)) {
      if (trimmedValue === "") return null;
      const parsedNumber = Number(trimmedValue);
      return Number.isNaN(parsedNumber) ? null : parsedNumber;
    }

    return trimmedValue || null;
  };

  const handleCarePlanTagUpdate = async (
    field: keyof CarePlanFilters,
    value: string
  ) => {
    const parsedValue = parseCarePlanFieldValue(field, value);
    const normalizedNewValue = parsedValue ?? null;
    const previousValue = carePlanData[field];

    if (Object.is(previousValue ?? null, normalizedNewValue)) {
      return;
    }

    setCarePlanData((prev) => ({
      ...prev,
      [field]: normalizedNewValue,
    }));

    try {
      const { updatePatientProfile } = await import(
        "@/lib/services/patient.service"
      );

      const response = await updatePatientProfile(patient.patient_id, {
        care_plan_filters: {
          [field]: normalizedNewValue,
        },
      });

      if (response.success) {
        toast.success(`${CARE_PLAN_FIELD_LABELS[field]} updated successfully`);
      } else {
        setCarePlanData((prev) => ({
          ...prev,
          [field]: previousValue,
        }));
        toast.error(
          `Failed to update ${CARE_PLAN_FIELD_LABELS[
            field
          ].toLowerCase()}. Please try again.`
        );
      }
    } catch (error) {
      setCarePlanData((prev) => ({
        ...prev,
        [field]: previousValue,
      }));
      console.error("Failed to update care plan field:", error);
      toast.error(
        `Failed to update ${CARE_PLAN_FIELD_LABELS[
          field
        ].toLowerCase()}. Please try again.`
      );
    }
  };

  return (
    <div className="border-b bg-white">
      {/* Top Section */}
      <div className="px-3 md:px-6 py-2 md:-mt-2 flex items-center justify-between">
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

          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            <EditableFieldPopover
              title="Change Patient Name"
              label="Patient Name"
              value={patientData.name}
              fieldType="text"
              onSave={(value) => handleFieldUpdate("name", value)}
            >
              <h1 className="text-base md:text-xl">{patientData.name}</h1>
            </EditableFieldPopover>

            {/* Phone Info - Mobile Only */}
            {patient.phi.phone && (
              <div className="lg:hidden flex items-center gap-1 text-[11px] text-slate-700">
                {patient.phi.phone}
                <button
                  onClick={handleCopyPhone}
                  className="inline-flex items-center justify-center hover:bg-slate-100 rounded p-0.5 transition-colors"
                  aria-label="Copy phone number"
                >
                  {copiedPhone ? (
                    <Check className="h-3 w-3 text-green-600" />
                  ) : (
                    <Copy className="h-3 w-3 text-slate-500" />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Risk Level Badge - Read Only */}
          {riskCategory && (
            <Badge
              variant="secondary"
              className={`text-xs flex items-center gap-1 ${
                riskCategory.toLowerCase() === "high"
                  ? "bg-red-50 text-red-700"
                  : riskCategory.toLowerCase() === "medium"
                  ? "bg-orange-50 text-orange-700"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              {/* Title Case */}
              Risk:{" "}
              {riskCategory
                .toLowerCase()
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            </Badge>
          )}

          {/* IP Potential Flag */}
          {ipPotentialFlag && (
            <Badge
              variant="secondary"
              className="bg-[#e3f2fd] text-[#1565c0] hover:bg-[#e3f2fd] text-xs flex items-center gap-1"
            >
              <BedDouble className="w-3 h-3" />
              IP Potential
            </Badge>
          )}
        </div>
      </div>

      {/* Clinical Flags Row */}
      <div className="px-3 md:px-6 pb-1.5 flex items-center gap-2 flex-wrap">
        {/* Care Tags */}
        {hasCareTags && (
          <div className="flex items-center gap-1.5 flex-wrap text-xs">
            <span className="font-medium text-slate-600">Care Tags:</span>
            {careGapFlag && (
              <Badge variant="outline" className="text-xs">
                Care Gap
              </Badge>
            )}
            {hasChronicDisease && (
              <Badge variant="outline" className="text-xs">
                Chronic
              </Badge>
            )}
            {hasMultipleChronicDisease && (
              <Badge variant="outline" className="text-xs">
                Multiple Chronic
              </Badge>
            )}
          </div>
        )}

        {/* Operational Snapshot Badges */}
        {patient.clinical_summary?.operational_snapshot?.badges?.map(
          (badge, index) => (
            <Badge
              key={index}
              variant="outline"
              className="text-xs whitespace-nowrap"
            >
              {badge}
            </Badge>
          )
        )}
      </div>

      {/* Care Plan Info - Gynae Workflow Specific */}
      <div className="px-3 md:px-6 pb-2 flex items-center gap-2 md:gap-3 text-xs md:text-sm overflow-x-auto md:overflow-x-visible scrollbar-hide">
        {hasObstetricsTask && (
          <>
            {/* Pregnancy Confirmed Badge */}
            {carePlanData.pregnancy_confirmed !== undefined &&
              carePlanData.pregnancy_confirmed !== null && (
                <EditableFieldPopover
                  title="Update Pregnancy Confirmation"
                  label="Pregnancy Confirmed"
                  value={carePlanData.pregnancy_confirmed ? "Yes" : "No"}
                  fieldType="select"
                  options={["Yes", "No"]}
                  onSave={(value) =>
                    handleCarePlanTagUpdate("pregnancy_confirmed", value)
                  }
                >
                  <Badge
                    variant="secondary"
                    className={`whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1 ${
                      carePlanData.pregnancy_confirmed
                        ? "bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    <Baby className="w-3.5 h-3.5" />
                    {carePlanData.pregnancy_confirmed
                      ? "Pregnancy Confirmed"
                      : "Pregnancy Not Confirmed"}
                  </Badge>
                </EditableFieldPopover>
              )}

            {/* EMP (Pregnancy Month) Badge */}
            {carePlanData.emp != null && isValidValue(carePlanData.emp) && (
              <EditableFieldPopover
                title="Update EMP"
                label="EMP (Months)"
                value={carePlanData.emp?.toString() ?? ""}
                onSave={(value) => handleCarePlanTagUpdate("emp", value)}
              >
                <Badge
                  variant="secondary"
                  className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1"
                >
                  <Heart className="w-3.5 h-3.5" />
                  EMP: {carePlanData.emp}{" "}
                  {carePlanData.emp === 1 ? "Month" : "Months"}
                </Badge>
              </EditableFieldPopover>
            )}

            {/* LMP Badge - Always Show */}
            <EditableFieldPopover
              title={
                carePlanData.lmp && isValidValue(carePlanData.lmp)
                  ? "Update LMP"
                  : "Add LMP"
              }
              label="Last Menstrual Period"
              value={
                carePlanData.lmp && isValidValue(carePlanData.lmp)
                  ? carePlanData.lmp
                  : ""
              }
              fieldType="calendar"
              onSave={(value) => handleCarePlanTagUpdate("lmp", value)}
            >
              <Badge
                variant="secondary"
                className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20 whitespace-nowrap flex items-center gap-1 md:gap-1.5 px-2 md:px-2.5 py-1 cursor-pointer text-[11px] md:text-xs"
              >
                <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 flex-shrink-0" />
                <span className="hidden sm:inline">LMP: </span>
                <span className="sm:hidden">LMP: </span>
                {carePlanData.lmp && isValidValue(carePlanData.lmp) ? (
                  carePlanData.lmp
                ) : (
                  <>
                    <span className="hidden sm:inline">Not Set</span>
                    <span className="sm:hidden">Add</span>
                  </>
                )}
              </Badge>
            </EditableFieldPopover>

            {/* EDD Badge - Always Show */}
            <EditableFieldPopover
              title={
                carePlanData.edd && isValidValue(carePlanData.edd)
                  ? "Update EDD"
                  : "Add EDD"
              }
              label="Expected Date of Delivery"
              value={
                carePlanData.edd && isValidValue(carePlanData.edd)
                  ? carePlanData.edd
                  : ""
              }
              fieldType="calendar"
              onSave={(value) => handleCarePlanTagUpdate("edd", value)}
            >
              <Badge
                variant="secondary"
                className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20 whitespace-nowrap flex items-center gap-1 md:gap-1.5 px-2 md:px-2.5 py-1 cursor-pointer text-[11px] md:text-xs"
              >
                <Calendar className="w-3 h-3 md:w-3.5 md:h-3.5 flex-shrink-0" />
                <span className="hidden sm:inline">EDD: </span>
                <span className="sm:hidden">EDD: </span>
                {carePlanData.edd && isValidValue(carePlanData.edd) ? (
                  carePlanData.edd
                ) : (
                  <>
                    <span className="hidden sm:inline">Not Set</span>
                    <span className="sm:hidden">Add</span>
                  </>
                )}
              </Badge>
            </EditableFieldPopover>

            {trimesterFlag && trimesterFlag.toLowerCase() !== "unknown" && (
              <Badge
                variant="secondary"
                className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20 whitespace-nowrap flex items-center gap-1.5 px-2.5 py-1"
              >
                <Heart className="w-3.5 h-3.5" />
                Trimester: {trimesterFlag}
              </Badge>
            )}

            {/* Gravida */}
            {carePlanData.gravida != null &&
              isValidValue(carePlanData.gravida) && (
                <EditableFieldPopover
                  title="Update Gravida"
                  label="Gravida"
                  value={carePlanData.gravida?.toString() ?? ""}
                  onSave={(value) => handleCarePlanTagUpdate("gravida", value)}
                >
                  <Badge
                    variant="outline"
                    className="text-xs border-[#13538a] text-[#13538a]"
                  >
                    G: {carePlanData.gravida}
                  </Badge>
                </EditableFieldPopover>
              )}

            {/* Para */}
            {carePlanData.para != null && isValidValue(carePlanData.para) && (
              <EditableFieldPopover
                title="Update Para"
                label="Para"
                value={carePlanData.para?.toString() ?? ""}
                onSave={(value) => handleCarePlanTagUpdate("para", value)}
              >
                <Badge
                  variant="outline"
                  className="text-xs border-[#13538a] text-[#13538a]"
                >
                  P: {carePlanData.para}
                </Badge>
              </EditableFieldPopover>
            )}

            {/* Live */}
            {carePlanData.live != null && isValidValue(carePlanData.live) && (
              <EditableFieldPopover
                title="Update Live Births"
                label="Live Births"
                value={carePlanData.live?.toString() ?? ""}
                onSave={(value) => handleCarePlanTagUpdate("live", value)}
              >
                <Badge
                  variant="outline"
                  className="text-xs border-[#13538a] text-[#13538a]"
                >
                  L: {carePlanData.live}
                </Badge>
              </EditableFieldPopover>
            )}

            {/* Abortion */}
            {carePlanData.abortion != null &&
              isValidValue(carePlanData.abortion) && (
                <EditableFieldPopover
                  title="Update Abortions"
                  label="Abortions"
                  value={carePlanData.abortion?.toString() ?? ""}
                  onSave={(value) => handleCarePlanTagUpdate("abortion", value)}
                >
                  <Badge
                    variant="outline"
                    className="text-xs border-[#13538a] text-[#13538a]"
                  >
                    A: {carePlanData.abortion}
                  </Badge>
                </EditableFieldPopover>
              )}

            {/* Death */}
            {carePlanData.death != null && carePlanData.death > 0 && (
              <EditableFieldPopover
                title="Update Infant Deaths"
                label="Infant Deaths"
                value={carePlanData.death?.toString() ?? ""}
                onSave={(value) => handleCarePlanTagUpdate("death", value)}
              >
                <Badge
                  variant="outline"
                  className="text-xs border-[#13538a] text-[#13538a]"
                >
                  D: {carePlanData.death}
                </Badge>
              </EditableFieldPopover>
            )}
          </>
        )}

        {/* Diagnosis */}
        {patient.clinical_summary?.primary_diagnosis &&
          isValidValue(patient.clinical_summary.primary_diagnosis) && (
            <span className="text-slate-700 whitespace-nowrap">
              Diagnosis:{" "}
              <span className="text-slate-900">
                {patient.clinical_summary.primary_diagnosis}
              </span>
            </span>
          )}
      </div>
    </div>
  );
}
