"use client"

import { PatientProfileV2 } from "./patient-profilev2";
import { usePatientProfile } from "@/hook/usePatientProfile";

interface PatientProfileV2WrapperProps {
  patientId: string;
}

export function PatientProfileV2Wrapper({ patientId }: PatientProfileV2WrapperProps) {
  const { patient, loading, error } = usePatientProfile(patientId);

  // Loading state
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#13538a] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading patient profile...</p>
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
            <h3 className="text-red-800 font-semibold mb-2">Error Loading Patient Profile</h3>
            <p className="text-red-600 text-sm">{error || "Patient not found"}</p>
          </div>
        </div>
      </div>
    );
  }

  // Render the v2 profile with patient data
  return <PatientProfileV2 patient={patient} />;
}
