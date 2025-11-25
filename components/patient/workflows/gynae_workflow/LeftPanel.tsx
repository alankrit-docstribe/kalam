"use client";

import { Badge } from "@/components/ui/badge";
import { Copy, Edit, X, PhoneCall } from "lucide-react";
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

import { AtlasLoader } from "@/components/ui/atlas-loader";

interface LeftPanelProps {
  patient: Patient;
  isMobile?: boolean;
  onPatientUpdate?: () => Promise<void>;
}

export function LeftPanel({ patient, isMobile = false }: LeftPanelProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Helper function to convert to title case
  const toTitleCase = (str: string): string => {
    if (!str || str === "N/A") return str;
    return str
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  // Helper function to truncate doctor name to "Dr. [First Two Words]..."
  const truncateDoctorName = (name: string): string => {
    if (!name || name === "N/A") return name;

    const words = name.split(" ");

    // If name starts with "Dr." or "Dr", handle it
    if (words[0]?.toLowerCase() === "dr." || words[0]?.toLowerCase() === "dr") {
      if (words.length <= 3) {
        // If total words are 3 or less (Dr. + 2 words), return as is
        return name;
      }
      // Return "Dr. [next two words]..."
      return `${words[0]} ${words[1]} ${words[2]}...`;
    } else {
      // If doesn't start with Dr., add it and take first 2 words
      if (words.length <= 2) {
        return `Dr. ${name}`;
      }
      return `Dr. ${words[0]} ${words[1]}...`;
    }
  };

  // Patient details state - initialize from API data
  const [name, setName] = useState(patient?.phi?.name || "N/A");
  const [age, setAge] = useState(patient?.phi?.age || "N/A");
  const [gender, setGender] = useState(patient?.phi?.gender || "N/A");
  const [uhid, setUhid] = useState(patient?.uhid || "N/A");
  const [clientUhid, setClientUhid] = useState(patient?.client_uhid || "N/A");
  const [phone, setPhone] = useState(patient?.phi?.phone || "N/A");
  const riskCategory = patient?.clinical_summary?.risk_category || "High";
  const [secondaryPhone, setSecondaryPhone] = useState("N/A");
  const [doctorName, setDoctorName] = useState(
    toTitleCase(patient?.last_visit?.doctor_name || "N/A")
  );
  const [department, setDepartment] = useState(
    toTitleCase(patient?.last_visit?.department || "N/A")
  );

  const [lastVisit, setLastVisit] = useState(
    patient?.last_visit?.visit_date
      ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "N/A"
  );
  const [followUpDate, setFollowUpDate] = useState(
    patient?.follow_up_date
      ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "N/A"
  );
  const uploadedBy = patient?.uploaded_by || "N/A";
  const [assignedTo, setAssignedTo] = useState("Unassigned");
  const [aboutPatient, setAboutPatient] = useState(
    patient?.clinical_summary?.ip_potential?.clinical_note ||
      patient?.clinical_summary?.summary_note ||
      "No summary available"
  );
  const hasObstetricsTask = (patient.task_actions ?? []).some(
    (action) => (action.action_type || "").toLowerCase() === "obstetrics"
  );
  // Handle pregnancy_dating which can be either an array or object
  const pregnancyDating = Array.isArray(
    patient?.clinical_summary?.pregnancy_dating
  )
    ? patient.clinical_summary.pregnancy_dating[0]
    : patient?.clinical_summary?.pregnancy_dating;

  console.log("Pregnancy Dating Data:", {
    raw: patient?.clinical_summary?.pregnancy_dating,
    processed: pregnancyDating,
    inference_notes: pregnancyDating?.inference_notes,
  });

  const pregnancyNotes =
    pregnancyDating?.inference_notes &&
    Array.isArray(pregnancyDating.inference_notes)
      ? pregnancyDating.inference_notes.filter(
          (note: any) => note && typeof note === "string" && note.trim() !== ""
        )
      : [];

  // Extract symptoms and risk factors from clinical summary
  // Use evidence if symptoms array is empty
  const possibleSymptoms =
    patient?.clinical_summary?.clinical_condition?.possible_symptoms?.[0];
  const symptomsToShow = Array.isArray(
    possibleSymptoms?.symptoms && possibleSymptoms.symptoms.length > 0
      ? possibleSymptoms.symptoms
      : possibleSymptoms?.evidence
  )
    ? (possibleSymptoms?.symptoms && possibleSymptoms.symptoms.length > 0
        ? possibleSymptoms.symptoms
        : possibleSymptoms?.evidence || []
      ).filter((item: any) => item && typeof item === "string")
    : [];
  const riskFactors = Array.isArray(
    patient?.clinical_summary?.clinical_condition?.risk_factors
  )
    ? patient.clinical_summary.clinical_condition.risk_factors.filter(
        (factor: any) => factor && typeof factor === "string"
      )
    : [];
  // Handle pregnancy_evidence which can be either an array or object
  const pregnancyEvidence = Array.isArray(
    patient?.clinical_summary?.pregnancy_evidence
  )
    ? patient.clinical_summary.pregnancy_evidence[0]
    : patient?.clinical_summary?.pregnancy_evidence;

  console.log("Pregnancy Evidence Data:", {
    raw: patient?.clinical_summary?.pregnancy_evidence,
    processed: pregnancyEvidence,
    obstetric_markers: pregnancyEvidence?.obstetric_markers,
  });

  const obstetricMarkers =
    pregnancyEvidence?.obstetric_markers &&
    Array.isArray(pregnancyEvidence.obstetric_markers)
      ? pregnancyEvidence.obstetric_markers.filter(
          (marker: any) => marker && typeof marker === "string"
        )
      : [];

  // Update state when patient prop changes
  useEffect(() => {
    setName(patient?.phi?.name || "N/A");
    setAge(patient?.phi?.age || "N/A");
    setGender(patient?.phi?.gender || "N/A");
    setUhid(patient?.uhid || "N/A");
    setClientUhid(patient?.client_uhid || "N/A");
    setPhone(patient?.phi?.phone || "N/A");
    setDoctorName(toTitleCase(patient?.last_visit?.doctor_name || "N/A"));
    setDepartment(toTitleCase(patient?.last_visit?.department || "N/A"));
    setLastVisit(
      patient?.last_visit?.visit_date
        ? new Date(patient.last_visit.visit_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A"
    );
    setFollowUpDate(
      patient?.follow_up_date
        ? new Date(patient.follow_up_date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A"
    );
    setAssignedTo("Unassigned");
    setAboutPatient(
      patient?.clinical_summary?.ip_potential?.clinical_note ||
        patient?.clinical_summary?.summary_note ||
        "No summary available"
    );
  }, [patient]);

  // Temporary state for drawer editing
  const [tempName, setTempName] = useState(name);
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
    setTempName(name);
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
    const verificationFieldKeys = verificationFields.map(
      (field) => field.field_key
    );

    // Special handling for uhid changes - parse and extract verification fields
    let uhidChanged = false;
    if (tempUhid !== uhid) {
      uhidChanged = true;

      // Parse the new uhid to get verification field values
      const parsedFields = getAllVerificationFieldsFromUhid(
        tempUhid,
        verificationFields
      );

      // Add parsed fields to updates (don't add raw uhid)
      Object.entries(parsedFields).forEach(([fieldKey, fieldValue]) => {
        if (verificationFieldKeys.includes(fieldKey)) {
          updates[fieldKey as keyof typeof updates] = fieldValue;
          changedFields.push(fieldKey);
        }
      });
    }

    // Check what actually changed (non-uhid fields)
    if (tempName !== name) {
      updates.name = tempName;
      changedFields.push("name");
    }
    if (tempAge !== age && !uhidChanged) {
      updates.age = tempAge;
      changedFields.push("age");
    }
    if (tempGender !== gender && !uhidChanged) {
      updates.gender = tempGender;
      changedFields.push("gender");
    }
    if (tempPhone !== phone && !uhidChanged) {
      updates.phone = tempPhone;
      changedFields.push("phone");
    }
    if (tempSecondaryPhone !== secondaryPhone) {
      updates.secondary_phone = tempSecondaryPhone;
      changedFields.push("secondary_phone");
    }
    if (tempDoctorName !== doctorName) {
      updates.doctor_name = tempDoctorName;
      changedFields.push("doctor_name");
    }
    if (tempDepartment !== department) {
      updates.department = tempDepartment;
      changedFields.push("department");
    }

    // If nothing changed, just close the drawer
    if (Object.keys(updates).length === 0) {
      setIsDrawerOpen(false);
      toast.info("No changes to save");
      return;
    }

    // Check if any changed field is a verification field
    const hasVerificationFieldEdit = changedFields.some((field) =>
      verificationFieldKeys.includes(field)
    );

    // If a verification field was edited, include ALL verification fields in the payload
    if (hasVerificationFieldEdit && verificationFieldKeys.length > 0) {
      // Map field keys to current values
      const fieldValueMap: Record<string, string> = uhidChanged
        ? getAllVerificationFieldsFromUhid(tempUhid, verificationFields)
        : {
            name: tempName,
            age: tempAge,
            gender: tempGender.toUpperCase(), // Convert gender to uppercase
            phone: tempPhone,
            secondary_phone: tempSecondaryPhone,
            doctor_name: tempDoctorName,
            department: tempDepartment,
          };

      // Add all verification fields to updates (even if not changed)
      verificationFieldKeys.forEach((fieldKey) => {
        if (fieldKey in fieldValueMap) {
          updates[fieldKey as keyof typeof updates] = fieldValueMap[fieldKey];
        }
      });
    }

    const previousState = {
      name,
      age,
      gender,
      uhid,
      phone,
      secondaryPhone,
      doctorName,
      department,
    };

    // Optimistically update UI before calling API
    setName(tempName);
    setAge(tempAge);
    setGender(tempGender);
    setUhid(tempUhid);
    setPhone(tempPhone);
    setSecondaryPhone(tempSecondaryPhone);
    setDoctorName(tempDoctorName);
    setDepartment(tempDepartment);
    setIsDrawerOpen(false);

    try {
      const { updatePatientProfile } = await import(
        "@/lib/services/patient.service"
      );
      const response = await updatePatientProfile(patient.patient_id, updates);

      if (response.success) {
        // Check if patient was merged and needs redirect
        // redirect_patient_id and merge_action are at root level of response
        const responseAny = response as any;
        if (
          responseAny?.redirect_patient_id &&
          responseAny?.merge_action === "merged"
        ) {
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
      setName(previousState.name);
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
        className={`${
          isMobile ? "w-full" : "w-[320px] border-r"
        } bg-white overflow-y-auto h-full`}
      >
        <div className="p-3 md:p-4 space-y-4 md:space-y-6">
          {/* Patient Details */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold">Patient Details</h3>
              <Edit
                className="w-4 h-4 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity flex-shrink-0"
                onClick={handleEditClick}
              />
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Name</span>
                <span className="font-semibold">{toTitleCase(name)}</span>
              </div>
              <div className="flex justify-between">
                <span>Age</span>
                <span>{age}</span>
              </div>
              <div className="flex justify-between">
                <span>Gender</span>
                <p>
                  {gender
                    ? gender.charAt(0).toUpperCase() +
                      gender.slice(1).toLowerCase()
                    : "N/A"}
                </p>
              </div>
              {/* <div className="flex justify-between items-center">
                <span>DocstribeId</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#13538a] font-bold">{uhid}</span>
                  <Copy
                    className="w-3.5 h-3.5 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity"
                    onClick={() => copyToClipboard(uhid, "DocstribeId")}
                  />
                </div>
              </div> */}
              <div className="flex justify-between items-center">
                <span>UHID</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#13538a] font-bold">{clientUhid}</span>
                  <Copy
                    className="w-3.5 h-3.5 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity"
                    onClick={() => copyToClipboard(clientUhid, "UHID")}
                  />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span>Phone</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{phone}</span>
                  <PhoneCall
                    className="w-3.5 h-3.5 text-green-600 cursor-pointer hover:text-green-700 transition-colors"
                    onClick={() => handleCallClick(phone)}
                    title="Call this number"
                  />
                  <Copy
                    className="w-3.5 h-3.5 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity"
                    onClick={() => copyToClipboard(phone, "Phone")}
                  />
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span>Secondary Phone</span>
                <div className="flex items-center gap-2">
                  <span className="font-bold">{secondaryPhone}</span>
                  <PhoneCall
                    className="w-3.5 h-3.5 text-green-600 cursor-pointer hover:text-green-700 transition-colors"
                    onClick={() => handleCallClick(secondaryPhone)}
                    title="Call this number"
                  />
                  <Copy
                    className="w-3.5 h-3.5 text-[#13538a] cursor-pointer hover:opacity-70 transition-opacity"
                    onClick={() =>
                      copyToClipboard(secondaryPhone, "Secondary Phone")
                    }
                  />
                </div>
              </div>
              <div className="flex justify-between">
                <span>Doctor Name</span>
                <span className="text-[#3f51b5] font-bold" title={doctorName}>
                  {truncateDoctorName(doctorName)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Department</span>
                <span>{department}</span>
              </div>
              <div className="flex justify-between">
                <span>Last Visit</span>
                <span>{lastVisit}</span>
              </div>
              <div className="flex justify-between">
                <span>Follow Up Date</span>
                <span>{followUpDate}</span>
              </div>
              <div className="flex justify-between">
                <span>Uploaded By</span>
                <span>{uploadedBy}</span>
              </div>
              <div className="flex justify-between">
                <span>Assigned To</span>
                <span>{assignedTo}</span>
              </div>
            </div>
          </div>

          {/* About Patient */}
          <div>
            <h3 className="text-sm mb-3 font-bold">About Patient</h3>
            {aboutPatient === "No summary available" && patient.is_verified ? (
              <AtlasLoader />
            ) : aboutPatient === "No summary available" ? (
              <p className="text-sm leading-relaxed">{aboutPatient}</p>
            ) : (
              <ul className="text-sm leading-relaxed list-disc pl-5 space-y-1">
                {aboutPatient
                  .split(".")
                  .filter((s) => s.trim())
                  .map((sentence, index) => (
                    <li key={index}>{sentence.trim()}</li>
                  ))}
              </ul>
            )}
          </div>

          {/* Possible Symptoms */}
          {symptomsToShow.length > 0 && (
            <div>
              <h3 className="text-sm mb-3 font-bold">Possible Symptoms</h3>
              <div className="flex flex-wrap gap-2">
                {symptomsToShow.map((symptom, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-orange-100 text-orange-700 hover:bg-orange-200"
                  >
                    {toTitleCase(symptom)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Risk Factors */}
          {riskFactors.length > 0 && (
            <div>
              <h3 className="text-sm mb-3 font-bold">Risk Factors</h3>
              <div className="flex flex-wrap gap-2">
                {riskFactors.map((factor, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-red-100 text-red-700 hover:bg-red-200"
                  >
                    {toTitleCase(factor)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Call Insights */}
          {/* {patient?.call_derived_analytics && (
            <div>
              <h3 className="text-sm mb-3 font-bold">Call Insights</h3>
              <div className="flex flex-wrap gap-2">
                {patient.call_derived_analytics.churn_risk && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {toTitleCase(patient.call_derived_analytics.churn_risk)} Risk
                  </Badge>
                )}
                {patient.call_derived_analytics.journey_stage && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {patient.call_derived_analytics.journey_stage.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </Badge>
                )}
                {patient.call_derived_analytics.blocker_code && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {patient.call_derived_analytics.blocker_code.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </Badge>
                )}
                {patient.call_derived_analytics.package_interest && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {patient.call_derived_analytics.package_interest.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </Badge>
                )}
                {patient.call_derived_analytics.next_action_type && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {patient.call_derived_analytics.next_action_type.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </Badge>
                )}
                {patient.call_derived_analytics.next_action_window && (
                  <Badge
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {patient.call_derived_analytics.next_action_window.replace(/_/g, " ").split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                  </Badge>
                )}
              </div>
            </div>
          )} */}

          {hasObstetricsTask && obstetricMarkers.length > 0 && (
            <div>
              <h3 className="text-sm mb-3 font-bold">Pregnancy Tags</h3>
              <div className="flex flex-wrap gap-2">
                {obstetricMarkers.map((marker: any, index: any) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20"
                  >
                    {toTitleCase(marker)}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Pregnancy Evidence */}
          {hasObstetricsTask && pregnancyNotes.length > 0 && (
            <div>
              <h3 className="text-sm mb-3 font-bold">Pregnancy Evidence</h3>
              <ul className="text-sm leading-relaxed space-y-2 list-disc pl-5">
                {pregnancyNotes.map((note: string, index: number) => (
                  <li key={index}>{note}</li>
                ))}
              </ul>
            </div>
          )}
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
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="border border-[#13538a]/30 focus:ring-2 focus:ring-[#13538a] focus:border-[#13538a]"
                />
              </div>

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
