"use client";

import { Badge } from "@/components/ui/badge";
import {
  Copy,
  Edit,
  X,
  ShieldAlert,
  Phone,
  PhoneCall,
  UserCircle2,
  Stethoscope,
  ClipboardList,
  CalendarDays,
  Hash,
  IdCard,
  Heart,
  Zap,
  Radiation,
  Droplet,
  Activity,
  AlertTriangle,
  ChevronLeft,
  MessageSquare,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Patient } from "@/lib/types/patient.types";
import { useAuth } from "@/lib/context/auth-context";
import { getAllVerificationFieldsFromUhid } from "@/lib/utils/uhid-parser";

interface LeftPanelProps {
  patient: Patient;
  isMobile?: boolean;
  onPatientUpdate?: () => Promise<void>;
}

export function LeftPanel({ patient, isMobile = false }: LeftPanelProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Helper function to format text to title case and remove underscores (keep plus signs)
  const formatToTitleCase = (text: string | null | undefined): string => {
    if (!text) return "";
    return text
      .split("_")
      .map(part => {
        return part
          .split("+")
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join("+");
      })
      .join(" ");
  };

  // Helper function to check if value is valid (not null, undefined, "N/A", "Unknown", etc.)
  const isValidValue = (value: string | null | undefined): boolean => {
    if (!value) return false;
    const normalizedValue = value.toLowerCase().trim();
    return (
      normalizedValue !== "n/a" &&
      normalizedValue !== "na" &&
      normalizedValue !== "unknown" &&
      !normalizedValue.startsWith("unknown ")
    );
  };

  // Patient details state - initialize from API data
  const [age, setAge] = useState(patient.phi.age || "N/A");
  const [gender, setGender] = useState(patient.phi.gender || "N/A");
  const [uhid, setUhid] = useState(patient.uhid || "N/A");
  const [clientUhid, setClientUhid] = useState(patient.client_uhid || "N/A");
  const [phone, setPhone] = useState(patient.phi.phone || "N/A");
  const riskCategory = patient?.clinical_summary?.risk_category || "High";
  const currentStatus = "Missed Followup"; // This will be dynamic based on patient status
  const [secondaryPhone, setSecondaryPhone] = useState("N/A");
  const [doctorName, setDoctorName] = useState(
    patient.last_visit?.doctor_name || "N/A"
  );
  const [department, setDepartment] = useState(
    patient?.last_visit?.department || "N/A"
  );
  const primaryDiagnosis = patient.clinical_summary?.primary_diagnosis || null;

  const [lastVisit, setLastVisit] = useState(
    patient.last_visit?.visit_date
      ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
      : "N/A"
  );
  const [followUpDate, setFollowUpDate] = useState(
    patient.follow_up_date
      ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
      : "N/A"
  );
  const uploadedBy = patient?.uploaded_by || "N/A";
  const [assignedTo, setAssignedTo] = useState("Unassigned");

  // Clinical data from patient
  const stage = patient.clinical_summary?.stage || null;
  const fraction = patient.clinical_summary?.fraction || null;
  const cycle = patient.clinical_summary?.cycle || null;
  const carePathway = patient.clinical_summary?.care_pathway || null;

  // Calculate last contact (placeholder logic)
  const calculateLastContact = () => {
    if (patient.last_visit?.visit_date) {
      const lastVisitDate = new Date(patient.last_visit.visit_date);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - lastVisitDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return `${diffDays} days ago`;
    }
    return "N/A";
  };

  const lastContact = calculateLastContact();

  // Update state when patient prop changes
  useEffect(() => {
    setAge(patient.phi.age || "N/A");
    setGender(patient.phi.gender || "N/A");
    setUhid(patient.uhid || "N/A");
    setClientUhid(patient.client_uhid || "N/A");
    setPhone(patient.phi.phone || "N/A");
    setDoctorName(patient.last_visit?.doctor_name || "N/A");
    setDepartment(patient.last_visit?.department || "N/A");
    setLastVisit(
      patient.last_visit?.visit_date
        ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
        : "N/A"
    );
    setFollowUpDate(
      patient.follow_up_date
        ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
        : "N/A"
    );
    setAssignedTo("Unassigned");
  }, [patient]);

  // Temporary state for drawer editing
  const [tempAge, setTempAge] = useState(age);
  const [tempGender, setTempGender] = useState(gender);
  const [tempUhid, setTempUhid] = useState(uhid);
  const [tempPhone, setTempPhone] = useState(phone);
  const [tempSecondaryPhone, setTempSecondaryPhone] = useState(secondaryPhone);
  const [tempDoctorName, setTempDoctorName] = useState(doctorName);
  const [tempDepartment, setTempDepartment] = useState(department);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleCallClick = (phoneNumber: string) => {
    if (phoneNumber && phoneNumber !== "N/A") {
      window.location.href = `tel:${phoneNumber}`;
    } else {
      toast.error("Phone number not available");
    }
  };

  const handleEditClick = () => {
    setTempAge(age);
    setTempGender(gender);
    setTempUhid(uhid);
    setTempPhone(phone);
    setTempSecondaryPhone(secondaryPhone);
    setTempDoctorName(doctorName);
    setTempDepartment(department);
    setIsDrawerOpen(true);
  };

  const handleSave = async () => {
    // Build update object with only changed fields
    const updates: {
      name?: string;
      age?: string;
      phone?: string;
      gender?: string;
      uhid?: string;
      secondary_phone?: string;
      doctor_name?: string;
      department?: string;
    } = {};

    // Track which fields actually changed
    const changedFields: string[] = [];

    // Get verification fields from auth context
    const verificationFields = user?.verification_fields?.form_fields || [];
    const verificationFieldKeys = verificationFields.map(field => field.field_key);

    // Special handling for uhid changes - parse and extract verification fields
    let uhidChanged = false;
    if (tempUhid !== uhid) {
      uhidChanged = true;

      // Parse the new uhid to get verification field values
      const parsedFields = getAllVerificationFieldsFromUhid(tempUhid, verificationFields);

      // Add parsed fields to updates (don't add raw uhid)
      Object.entries(parsedFields).forEach(([fieldKey, fieldValue]) => {
        if (verificationFieldKeys.includes(fieldKey)) {
          updates[fieldKey as keyof typeof updates] = fieldValue;
          changedFields.push(fieldKey);
        }
      });
    }

    // Check what actually changed (non-uhid fields)
    if (tempAge !== age && !uhidChanged) {
      updates.age = tempAge;
      changedFields.push('age');
    }
    if (tempGender !== gender && !uhidChanged) {
      updates.gender = tempGender;
      changedFields.push('gender');
    }
    if (tempPhone !== phone && !uhidChanged) {
      updates.phone = tempPhone;
      changedFields.push('phone');
    }
    if (tempSecondaryPhone !== secondaryPhone) {
      updates.secondary_phone = tempSecondaryPhone;
      changedFields.push('secondary_phone');
    }
    if (tempDoctorName !== doctorName) {
      updates.doctor_name = tempDoctorName;
      changedFields.push('doctor_name');
    }
    if (tempDepartment !== department) {
      updates.department = tempDepartment;
      changedFields.push('department');
    }

    // If nothing changed, just close the drawer
    if (Object.keys(updates).length === 0) {
      setIsDrawerOpen(false);
      toast.info("No changes to save");
      return;
    }

    // Check if any changed field is a verification field
    const hasVerificationFieldEdit = changedFields.some(field =>
      verificationFieldKeys.includes(field)
    );

    // If a verification field was edited, include ALL verification fields in the payload
    if (hasVerificationFieldEdit && verificationFieldKeys.length > 0) {
      // Map field keys to current values
      const fieldValueMap: Record<string, string> = uhidChanged
        ? getAllVerificationFieldsFromUhid(tempUhid, verificationFields)
        : {
            age: tempAge,
            gender: tempGender.toUpperCase(), // Convert gender to uppercase
            phone: tempPhone,
            secondary_phone: tempSecondaryPhone,
            doctor_name: tempDoctorName,
            department: tempDepartment,
          };

      // Add all verification fields to updates (even if not changed)
      verificationFieldKeys.forEach(fieldKey => {
        if (fieldKey in fieldValueMap) {
          updates[fieldKey as keyof typeof updates] = fieldValueMap[fieldKey];
        }
      });
    }

    const previousState = {
      age,
      gender,
      uhid,
      phone,
      secondaryPhone,
      doctorName,
      department,
    };

    // Optimistically update UI before calling API
    setAge(tempAge);
    setGender(tempGender);
    setUhid(tempUhid);
    setPhone(tempPhone);
    setSecondaryPhone(tempSecondaryPhone);
    setDoctorName(tempDoctorName);
    setDepartment(tempDepartment);
    setIsDrawerOpen(false);

    try {
      const { updatePatientProfile } = await import("@/lib/services/patient.service");
      const response = await updatePatientProfile(patient.patient_id, updates);

      if (response.success) {
        // Check if patient was merged and needs redirect
        // redirect_patient_id and merge_action are at root level of response
        const responseAny = response as any;
        if (responseAny?.redirect_patient_id && responseAny?.merge_action === "merged") {
          const redirectPatientId = responseAny.redirect_patient_id;
          const mergedFromId = responseAny.merged_from_patient_id;

          toast.success(
            `Patient merged successfully! Redirecting to merged patient profile...`,
            { duration: 3000 }
          );

          // Redirect to the merged patient's profile
          setTimeout(() => {
            router.push(`/patient/${redirectPatientId}`);
          }, 1500);
        } else {
          toast.success("Patient details updated successfully");
        }
      } else {
        throw new Error("Failed to update patient details");
      }
    } catch (error) {
      // Revert to previous state if API fails
      setAge(previousState.age);
      setGender(previousState.gender);
      setUhid(previousState.uhid);
      setPhone(previousState.phone);
      setSecondaryPhone(previousState.secondaryPhone);
      setDoctorName(previousState.doctorName);
      setDepartment(previousState.department);
      console.error("Failed to update patient profile:", error);
      toast.error("Failed to update patient details. Please try again.");
    }
  };

  return (
    <>
      <div
        className={`${isMobile ? "w-full" : "w-[320px] border-r"} bg-gradient-to-b from-slate-50 to-white overflow-y-auto overflow-x-hidden h-full`}
      >
        <div className="space-y-0 min-w-0">
          {/* Header with Blue Background and Patient Name */}
          <div className="bg-gradient-to-r from-[#0d3a61] to-[#2c82d8] px-4 py-5 text-white">

            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold mb-1.5 truncate">{patient.phi.name || "Unknown Patient"}</h2>
                <p className="text-blue-100 text-sm flex items-center gap-1.5 truncate">
                  <Hash className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="truncate">ID: {uhid}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Risk & Status Section */}
          <div className="px-4 py-4 border-b bg-white">
            <h3 className="text-xs font-semibold text-slate-500 mb-3  tracking-wide">Risk & Status</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-slate-500 mb-1">Risk Level</p>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span className="text-sm font-semibold text-red-600">{riskCategory}</span>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Current Status</p>
                <p className="text-sm font-medium text-red-600">{currentStatus}</p>
              </div>
            </div>
          </div>

          {/* Demographics Section */}
          <div className="px-4 py-4 border-b bg-white">
            <h3 className="text-xs font-semibold text-slate-500 mb-3  tracking-wide">Demographics</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <UserCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-slate-500 mb-1">Age / Gender</p>
                  <p className="text-sm font-medium text-slate-900">
                    {age} yrs / {gender ? gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase() : "N/A"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-slate-500 mb-1">Phone</p>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-medium text-[#1976d2]">{phone}</p>
                    <PhoneCall
                      className="w-3.5 h-3.5 text-green-600 cursor-pointer hover:text-green-700 transition-colors flex-shrink-0"
                      onClick={() => handleCallClick(phone)}
                      title="Call this number"
                    />
                    <Copy
                      className="w-3.5 h-3.5 text-slate-400 cursor-pointer hover:text-[#1976d2] transition-colors flex-shrink-0"
                      onClick={() => copyToClipboard(phone, "Phone")}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clinical Info Section */}
          <div className="px-4 py-4 border-b bg-white">
            <h3 className="text-xs font-semibold text-slate-500 mb-3  tracking-wide">Clinical Info</h3>
            <div className="space-y-3">
              {isValidValue(department) && (
                <div className="flex items-start gap-2">
                  <Stethoscope className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Specialty</p>
                    <p className="text-sm font-medium text-slate-900">{department}</p>
                  </div>
                </div>
              )}

              {isValidValue(primaryDiagnosis) && (
                <div className="flex items-start gap-2">
                  <Activity className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Primary Diagnosis</p>
                    <p className="text-sm font-medium text-slate-900">{primaryDiagnosis}</p>
                  </div>
                </div>
              )}

              {isValidValue(doctorName) && (
                <div className="flex items-start gap-2">
                  <UserCircle2 className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Attending Physician</p>
                    <p className="text-sm font-medium text-[#1976d2]">{doctorName}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Care Plan Tags from DealHeader */}
            {(isValidValue(carePathway) || isValidValue(stage) || isValidValue(fraction) || isValidValue(cycle)) && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap gap-1.5">
                  {isValidValue(carePathway) && (
                    <Badge variant="secondary" className="bg-[#e3f2fd] text-[#1976d2] hover:bg-[#e3f2fd] text-[10px] flex items-center gap-1 px-2 py-0.5 max-w-full">
                      <Zap className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{formatToTitleCase(carePathway)}</span>
                    </Badge>
                  )}

                  {isValidValue(stage) && (
                    <Badge variant="secondary" className="bg-[#fce4ec] text-[#c2185b] hover:bg-[#fce4ec] text-[10px] px-2 py-0.5">
                      Stage: {stage}
                    </Badge>
                  )}

                  {isValidValue(fraction) && (
                    <Badge variant="secondary" className="bg-[#fff3e0] text-[#e65100] hover:bg-[#fff3e0] text-[10px] flex items-center gap-1 px-2 py-0.5">
                      <Radiation className="w-3 h-3 flex-shrink-0" />
                      Frac: {fraction}
                    </Badge>
                  )}

                  {isValidValue(cycle) && (
                    <Badge variant="secondary" className="bg-[#e1f5fe] text-[#0277bd] hover:bg-[#e1f5fe] text-[10px] flex items-center gap-1 px-2 py-0.5">
                      <Droplet className="w-3 h-3 flex-shrink-0" />
                      Cyc: {cycle}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Timeline Section */}
          <div className="px-4 py-4 bg-white">
            <h3 className="text-xs font-semibold text-slate-500 mb-3  tracking-wide">Timeline</h3>
            <div className="space-y-3">
              {isValidValue(lastVisit) && lastVisit !== "N/A" && (
                <div className="flex items-start gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Discharge Date</p>
                    <p className="text-sm font-medium text-slate-900">{lastVisit}</p>
                  </div>
                </div>
              )}

              {isValidValue(followUpDate) && followUpDate !== "N/A" && (
                <div className="flex items-start gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Next Follow-up</p>
                    <p className="text-sm font-medium text-slate-900">{followUpDate}</p>
                  </div>
                </div>
              )}

              {lastContact && lastContact !== "N/A" && (
                <div className="flex items-start gap-2">
                  <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs text-slate-500 mb-1">Last Contact</p>
                    <p className="text-sm font-medium text-slate-900">{lastContact}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Patient Details Drawer */}
      <Drawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        direction="right"
      >
        <DrawerContent className="h-full w-full sm:w-[400px] sm:max-w-[400px] border-l-4 border-[#13538a]">
          <DrawerHeader className="relative pr-12">
            <X
              className="absolute right-3 sm:right-4 top-3 sm:top-4 w-5 h-5 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity flex-shrink-0"
              onClick={() => setIsDrawerOpen(false)}
            />
            <DrawerTitle className="pr-2">Edit Patient Details</DrawerTitle>
            <DrawerDescription className="pr-2">
              Update patient information below
            </DrawerDescription>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-4">
            <div className="space-y-4 pb-4">
              <div className="space-y-2">
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  value={tempAge}
                  onChange={(e) => setTempAge(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Input
                  id="gender"
                  value={tempGender}
                  onChange={(e) => setTempGender(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="uhid">UHID</Label>
                <Input
                  id="uhid"
                  value={tempUhid}
                  onChange={(e) => setTempUhid(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={tempPhone}
                  onChange={(e) => setTempPhone(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondaryPhone">Secondary Phone</Label>
                <Input
                  id="secondaryPhone"
                  value={tempSecondaryPhone}
                  onChange={(e) => setTempSecondaryPhone(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="doctorName">Doctor Name</Label>
                <Input
                  id="doctorName"
                  value={tempDoctorName}
                  onChange={(e) => setTempDoctorName(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  value={tempDepartment}
                  onChange={(e) => setTempDepartment(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>
            </div>
          </div>

          <DrawerFooter>
            <div className="flex gap-3 w-full">
              <DrawerClose asChild>
                <Button
                  variant="outline"
                  className="flex-1 rounded-full shadow-md hover:shadow-lg transition-all"
                >
                  Cancel
                </Button>
              </DrawerClose>
              <Button
                onClick={handleSave}
                className="flex-1 rounded-full bg-gradient-to-r from-[#13538a] to-[#3f51b5] hover:from-[#0f4470] hover:to-[#303f9f] text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                Save Changes
              </Button>
            </div>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
