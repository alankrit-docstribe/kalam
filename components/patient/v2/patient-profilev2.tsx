"use client"

import { WorkflowResolver } from "@/components/patient/workflows";
import type { Patient } from "@/lib/types/patient.types";

interface PatientProfileV2Props {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

/**
 * PatientProfileV2 Component
 *
 * This is the main patient profile component that uses WorkflowResolver
 * to dynamically render the appropriate workflow-based profile.
 *
 * The workflow is determined by the patient.workflow_type field from the API response.
 */
export function PatientProfileV2({ patient, onPatientUpdate }: PatientProfileV2Props) {
  return <WorkflowResolver patient={patient} onPatientUpdate={onPatientUpdate} />;
}
