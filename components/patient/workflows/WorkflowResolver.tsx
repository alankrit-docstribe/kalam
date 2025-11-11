"use client"

import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { Patient } from "@/lib/types/patient.types";
import { detectWorkflowType } from "@/lib/utils/workflow-detector";

interface WorkflowResolverProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

// Dynamically import workflow components
const CancerWorkflowProfile = dynamic(
  () => import("./cancer_workflow").then((mod) => mod.CancerWorkflowProfile),
  {
    loading: () => <div className="flex items-center justify-center h-screen">Loading Cancer Workflow...</div>,
  }
);

const DefaultWorkflowProfile = dynamic(
  () => import("./default_workflow").then((mod) => mod.DefaultWorkflowProfile),
  {
    loading: () => <div className="flex items-center justify-center h-screen">Loading Profile...</div>,
  }
);

const GynaeWorkflowProfile = dynamic(
  () => import("./gynae_workflow").then((mod) => mod.GynaeWorkflowProfile),
  {
    loading: () => <div className="flex items-center justify-center h-screen">Loading Profile...</div>,
  }
);

/**
 * WorkflowResolver Component
 *
 * This component dynamically resolves and renders the appropriate patient profile
 * based on the workflow detected from patient data.
 *
 * Workflow Detection Priority:
 * 1. patient.workflow_type (if available)
 * 2. Clinical data analysis (diagnosis, department, care pathway)
 * 3. Default fallback
 *
 * Workflow Mapping:
 * - cancer_workflow -> CancerWorkflowProfile
 * - default_workflow -> DefaultWorkflowProfile
 * - (fallback) -> DefaultWorkflowProfile
 *
 * @example
 * ```tsx
 * <WorkflowResolver patient={patientData} />
 * ```
 */
export function WorkflowResolver({ patient, onPatientUpdate }: WorkflowResolverProps) {
  const ProfileComponent = useMemo(() => {
    // Smart detection: checks workflow_type, clinical data, diagnosis, department
    const detectedWorkflow = detectWorkflowType(patient);

    // console.log("Patient workflow_type:", patient.workflow_code);
    // console.log("Detected workflow:", detectedWorkflow);
    // console.log("Patient diagnosis:", patient.clinical_summary?.patient_profile?.primary_diagnosis);
    // console.log("Patient department:", patient.clinical_summary?.patient_profile?.department);

    switch (detectedWorkflow) {
      case "cancer_workflow":
        return CancerWorkflowProfile;
      case "gynae_workflow":
        return GynaeWorkflowProfile;
      case "default_workflow":
      default:
        return DefaultWorkflowProfile;
    }
  }, [patient]);

  return <ProfileComponent patient={patient} onPatientUpdate={onPatientUpdate} />;
}
