"use client";

import { useMemo } from "react";
import { PatientProfileV2 } from "./patient-profilev2";
import { usePatientProfile } from "@/hook/usePatientProfile";
import { VerificationScreen } from "@/components/patient/v1/VerificationScreen";
import { useAuth } from "@/lib/context/auth-context";

interface PatientProfileV2WrapperProps {
  patientId: string;
}

/**
 * Parse UHID to extract age, gender, and phone number
 * Format: age_gender_number (e.g., "62_female_9876543211")
 * Returns empty strings if UHID doesn't match expected format
 */
function parseUHID(uhid: string): {
  age: string;
  gender: string;
  phone: string;
} {
  const parts = uhid.split("_");

  if (parts.length === 3) {
    const [age, gender, phone] = parts;
    return {
      age: age || "",
      gender: gender
        ? gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase()
        : "",
      phone: phone || "",
    };
  }

  // Return empty if UHID doesn't match expected format
  return {
    age: "",
    gender: "",
    phone: "",
  };
}

function formatStringValue(value?: string | number | null): string {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}

function formatGenderValue(gender?: string | null): string {
  const formatted = formatStringValue(gender);
  if (!formatted) return "";

  const normalized = formatted.toLowerCase();
  if (normalized === "m" || normalized === "male") return "Male";
  if (normalized === "f" || normalized === "female") return "Female";
  if (normalized === "o" || normalized === "other") return "Other";

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function PatientProfileV2Wrapper({
  patientId,
}: PatientProfileV2WrapperProps) {
  const { patient, loading, error, refetch, updatePatient } =
    usePatientProfile(patientId);
  const { user } = useAuth();

  const parsedUHIDData = useMemo(() => {
    if (!patient?.uhid) {
      return { age: "", gender: "", phone: "" };
    }
    return parseUHID(patient.uhid);
  }, [patient?.uhid]);

  const verificationPatientData = useMemo(() => {
    if (!patient) {
      return { firstName: "", lastName: "", age: "", gender: "", phone: "" };
    }

    const phiData = patient.phi || {};
    const phiName = formatStringValue(phiData.name);
    const [phiFirstName, ...phiRemainingName] = phiName
      ? phiName.split(/\s+/)
      : [];

    return {
      firstName: phiFirstName || "",
      lastName: phiRemainingName.join(" "),
      age: formatStringValue(phiData.age) || parsedUHIDData.age,
      gender: formatGenderValue(phiData.gender) || parsedUHIDData.gender,
      phone: formatStringValue(phiData.phone) || parsedUHIDData.phone,
    };
  }, [patient, parsedUHIDData]);

  // Loading state
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#13538a] mx-auto mb-4"></div>
          <p className="text-base text-gray-600">Loading patient profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !patient) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-lg text-red-800 font-semibold mb-2">
              Error Loading Patient Profile
            </h3>
            <p className="text-base text-red-600">
              {error || "Patient not found"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show verification screen if patient is not verified
  if (patient.is_verified === false) {
    // Parse UHID to get initial patient data
    const parsedData = parsedUHIDData;

    // Get all prescription images from visits
    const allPrescriptionImages: string[] = [];
    patient.visits?.forEach((visit) => {
      // console.log('[PatientProfileV2Wrapper] Processing visit:', {
      //   visit_id: visit.visit_id,
      //   prescription_ids: visit.prescription_ids,
      //   prescription_images_count: visit.prescription_images?.length
      // });

      visit.prescription_images?.forEach((prescription) => {
        // console.log('[PatientProfileV2Wrapper] Prescription images:', {
        //   prescription_id: prescription.prescription_id,
        //   image_urls: prescription.image_urls
        // });
        prescription.image_urls.forEach((url) => {
          allPrescriptionImages.push(url);
        });
      });
    });

    // Get the first prescription ID from the fetched prescription images
    const firstPrescriptionId =
      patient.visits?.[0]?.prescription_images?.[0]?.prescription_id || null;

    // console.log('[PatientProfileV2Wrapper] Showing verification screen', {
    //   patientId,
    //   firstPrescriptionId,
    //   userId: user?.user,
    //   parsedData,
    //   verificationPatientData,
    //   allPrescriptionImages,
    //   totalImages: allPrescriptionImages.length
    // });

    const handleVerification = async () => {
      // console.log('[PatientProfileV2Wrapper] Verification completed, refetching patient data');

      // Optimistically update patient to verified to show profile immediately
      updatePatient({ is_verified: true });

      // After successful verification, refetch the patient data in background
      await refetch(true);
    };

    // Get user ID
    const userId = typeof user?.user === "string" ? user.user : user?.user?.id;

    // Get workflow_code from patient's workflow_code field
    const workflowCode = patient.workflow_code || undefined;
    // console.log('[PatientProfileV2Wrapper] Workflow code for verification:', {
    //   workflowCode,
    //   fromWorkflowCode: patient.workflow_code
    // });

    return (
      <VerificationScreen
        onVerify={handleVerification}
        prescriptionImages={allPrescriptionImages}
        patientData={verificationPatientData}
        patientId={patientId}
        prescriptionId={firstPrescriptionId || undefined}
        verifiedBy={userId || undefined}
        workflowCode={workflowCode}
      />
    );
  }

  // Render the v2 profile with patient data
  return <PatientProfileV2 patient={patient} onPatientUpdate={refetch} />;
}
