import type { Patient } from "@/lib/types/patient.types";

/**
 * Supported workflow types
 */
export type WorkflowType =
  | "cancer_workflow"
  | "default_workflow"
  | string; // Allow extensibility

/**
 * Detect workflow type from patient data
 *
 * This function intelligently determines the workflow based on multiple criteria:
 * 1. First checks patient.workflows[0].workflow_code if available (PRIMARY SOURCE)
 * 2. Falls back to patient.workflow_type if available
 * 3. Falls back to detecting from clinical data (department, diagnosis, etc.)
 * 4. Returns default_workflow if unable to determine
 *
 * @param patient - Patient data from API
 * @returns Detected workflow type
 */
export function detectWorkflowType(patient: Patient): WorkflowType {
  // Priority 1: Use workflows array (first workflow's workflow_code)
  if (patient.workflows && patient.workflows.length > 0) {
    const workflowCode = patient.workflows[0].workflow_code;
    if (workflowCode && workflowCode.trim() !== "") {
      console.log("✅ Using workflow_code from workflows array:", workflowCode);
      return normalizeWorkflowType(workflowCode);
    }
  }

  // Priority 2: Use workflow_type if available and not empty
  if (patient.workflow_type && patient.workflow_type.trim() !== "") {
    console.log("✅ Using workflow_type:", patient.workflow_type);
    return normalizeWorkflowType(patient.workflow_type);
  }

  // Priority 3: Detect from clinical data
  const detectedWorkflow = detectFromClinicalData(patient);
  if (detectedWorkflow) {
    console.log("✅ Detected from clinical data:", detectedWorkflow);
    return detectedWorkflow;
  }

  // Priority 4: Detect from department
  const departmentWorkflow = detectFromDepartment(patient);
  if (departmentWorkflow) {
    console.log("✅ Detected from department:", departmentWorkflow);
    return departmentWorkflow;
  }

  // Default fallback
  console.log("⚠️ Using default workflow (fallback)");
  return "default_workflow";
}

/**
 * Normalize workflow type to standard format
 */
function normalizeWorkflowType(workflowType: string): WorkflowType {
  const normalized = workflowType.toLowerCase().trim();

  // Handle variations
  if (normalized.includes("cancer") || normalized.includes("oncology")) {
    return "cancer_workflow";
  }

  if (normalized === "default" || normalized === "default_workflow") {
    return "default_workflow";
  }

  // Return as-is for unknown workflows (will be handled by resolver fallback)
  return normalized;
}

/**
 * Detect workflow from clinical summary data
 */
function detectFromClinicalData(patient: Patient): WorkflowType | null {
  const clinicalSummary = patient.clinical_summary;

  if (!clinicalSummary) {
    return null;
  }

  // Check patient profile
  const profile = clinicalSummary.patient_profile;
  if (profile) {
    // Check for cancer-specific fields
    if (
      profile.stage ||
      profile.fraction ||
      profile.cycle ||
      profile.care_pathway?.toLowerCase().includes("chemo") ||
      profile.care_pathway?.toLowerCase().includes("radio")
    ) {
      return "cancer_workflow";
    }

    // Check primary diagnosis
    if (profile.primary_diagnosis) {
      const diagnosis = profile.primary_diagnosis.toLowerCase();
      if (
        diagnosis.includes("cancer") ||
        diagnosis.includes("carcinoma") ||
        diagnosis.includes("oncology") ||
        diagnosis.includes("tumor") ||
        diagnosis.includes("malignancy") ||
        diagnosis.includes("metasta") || // metastasis, metastatic
        diagnosis.match(/\bca\s/i) || // "Ca cervix", "Ca breast", etc.
        diagnosis.includes("neoplasm")
      ) {
        return "cancer_workflow";
      }
    }

    // Check department
    if (profile.department) {
      const dept = profile.department.toLowerCase();
      if (
        dept.includes("oncology") ||
        dept.includes("cancer") ||
        dept.includes("radiation") ||
        dept.includes("chemotherapy")
      ) {
        return "cancer_workflow";
      }
    }
  }

  // Check differential diagnoses
  if (clinicalSummary.differential_diagnoses?.length > 0) {
    const hasCancerDiagnosis = clinicalSummary.differential_diagnoses.some(
      (diagnosis) => {
        const name = diagnosis.disease_name.toLowerCase();
        return (
          name.includes("cancer") ||
          name.includes("carcinoma") ||
          name.includes("tumor") ||
          name.includes("malignancy")
        );
      }
    );

    if (hasCancerDiagnosis) {
      return "cancer_workflow";
    }
  }

  return null;
}

/**
 * Detect workflow from department/last visit
 */
function detectFromDepartment(patient: Patient): WorkflowType | null {
  // Check last visit department
  if (patient.last_visit?.department) {
    const dept = patient.last_visit.department.toLowerCase();
    if (
      dept.includes("oncology") ||
      dept.includes("cancer") ||
      dept.includes("radiation") ||
      dept.includes("chemotherapy")
    ) {
      return "cancer_workflow";
    }
  }

  return null;
}

/**
 * Check if patient is in cancer workflow
 */
export function isCancerWorkflow(patient: Patient): boolean {
  return detectWorkflowType(patient) === "cancer_workflow";
}

/**
 * Check if patient is in default workflow
 */
export function isDefaultWorkflow(patient: Patient): boolean {
  return detectWorkflowType(patient) === "default_workflow";
}

/**
 * Get workflow display name
 */
export function getWorkflowDisplayName(workflowType: WorkflowType): string {
  const displayNames: Record<string, string> = {
    cancer_workflow: "Cancer Workflow",
    default_workflow: "Default Workflow",
  };

  return displayNames[workflowType] || workflowType;
}
