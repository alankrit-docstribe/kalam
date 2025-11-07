// Patient Profile API Response Types

export interface PatientPHI {
  name: string;
  age: string;
  gender: string;
  phone: string;
}

export interface LastVisit {
  visit_date: string;
  department: string;
  doctor_name: string;
}

export interface VisitInfo {
  visit_date: string;
  doctor_name: string;
  department: string;
}

export interface PrescriptionImageFile {
  file_id: string;
  prescription_id: string;
  url: string;
  expires_in: number;
  error: string | null;
}

export interface PrescriptionImage {
  prescription_id: string;
  image_urls: string[];
  uploaded_by?: string;
}

export interface Visit {
  visit_id: string;
  visit_info: VisitInfo;
  prescription_ids: string[];
  prescription_images?: PrescriptionImage[]; // Populated after fetching from API
}

export interface TaskAction {
  action_id: string;
  visit_id: string;
  urgency: string;
  department: string;
  action_type: string;
  due_date: string;
  associated_appointment_id: string;
  status: string;
  source: string;
  revenue_potential: number;
  workflow_type: string | null;
  description: string;
  evidence: string;
  title: string;
}

export interface ClinicalMeta {
  age: number;
  dob: string | null;
  sex: string;
  patient_id: string | null;
  current_date: string;
  last_visit_date: string;
  primary_provider: string;
}

export interface ChronicFlag {
  chronic_evidence: string;
  has_chronic_disease: boolean;
  has_multiple_chronic_disease: boolean;
}

export interface NextFollowUp {
  location: string;
  priority: string;
  visit_type: string;
  doctor_name: string;
  days_from_now: number;
  scheduled_date: string;
  follow_up_focus: string[];
}

export interface CareGap {
  gap: string;
  impact: string;
  priority: string;
  days_overdue: number;
}

export interface CareGapsPresent {
  gaps: CareGap[];
  care_gap_flag: boolean;
}

export interface PossibleSymptom {
  evidence: string[];
  severity: string;
  symptoms: string[];
  condition: string;
}

export interface ClinicalCondition {
  risk_factors: string[];
  possible_symptoms: PossibleSymptom[];
}

export interface RiskStratification {
  risk_category: string;
  overall_risk_score: number;
}

export interface RedFlag {
  flag: string;
  action: string;
  severity: string;
  timeframe: string;
}

export interface CareContinu {
  recommended: string[];
  future_of_health_score: number;
  future_of_health_category: string;
}

export interface RevenuePotential {
  pending: string[];
  total_indian_rupees: number;
}

export interface OperationalSnapshot {
  flags: string[];
  badges: string[];
  allergies: string[];
  red_flags: RedFlag[];
  care_continuum: CareContinu;
  revenue_potential: RevenuePotential;
  critical_medications: string[];
  key_clinical_factors: string[];
}

export interface DifferentialDiagnosis {
  evidence: string;
  symptoms: string[];
  department: string;
  risk_score: number;
  disease_name: string;
}

export interface PatientProfile {
  care_pathway: string;
  department: string;
  fraction: string;
  primary_consultant: string;
  primary_diagnosis: string;
  risk_category: string;
  stage: string;
  cycle: string;
  summary_note: string;
}

export interface ClinicalSummary {
  meta: ClinicalMeta;
  chronic_flag: ChronicFlag;
  next_follow_up: NextFollowUp;
  care_gaps_present: CareGapsPresent;
  clinical_condition: ClinicalCondition;
  risk_stratification: RiskStratification;
  operational_snapshot: OperationalSnapshot;
  differential_diagnoses: DifferentialDiagnosis[];
  patient_profile: PatientProfile;
  care_pathway: string;
  department: string;
  fraction: string;
  primary_consultant: string;
  primary_diagnosis: string;
  risk_category: string;
  stage: string;
  cycle: string;
  summary_note: string;
}

export interface Appointment {
  // Define appointment structure as needed
  appointment_id?: string;
  appointment_date?: string;
  doctor_name?: string;
  department?: string;
  status?: string;
}

export interface AppointmentData {
  visit_action_id: string[]; // Task IDs
  appointment_date: string; // ISO 8601 datetime string
}

export interface CallHistoryMetaData {
  call_duration?: string;
  agent_name?: string;
  call_type?: string;
  appointment_data?: AppointmentData;
  [key: string]: unknown; // Allow additional metadata fields
}

export interface CallHistory {
  call_id?: string;
  patient_id: string;
  call_status: string;
  call_reason: string;
  call_sub_reason: string;
  remarks?: string;
  follow_up_date?: string;
  meta_data?: CallHistoryMetaData;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCallHistoryRequest {
  patient_id: string;
  call_status: string;
  call_reason: string;
  call_sub_reason: string;
  remarks?: string;
  follow_up_date?: string;
  meta_data?: CallHistoryMetaData;
}

export interface WorkflowStatus {
  id: string;
  status_code: string;
  status_name: string;
  status_type: string;
  is_active: boolean;
  is_initial_state: boolean;
  is_terminal: boolean;
  config: {
    label: string;
    description: string;
  };
}

export interface WorkflowConfig {
  id: string;
  workflow_code: string;
  workflow_name: string;
  description: string;
  has_patient_view: boolean;
  has_task_view: boolean;
  default_view: string;
  workflow_entity_type: string;
  statuses: WorkflowStatus[];
}

// Patient Profile Update Types
export interface UpdatePatientProfileRequest {
  name?: string;
  age?: string;
  phone?: string;
  gender?: string;
  uhid?: string;
  secondary_phone?: string;
  doctor_name?: string;
  department?: string;
}

export interface UpdatePatientProfileResponse {
  success: boolean;
  message?: string;
  data?: PatientPHI;
}

// Visit Action Update Types
export interface UpdateVisitActionRequest {
  title?: string;
}

export interface UpdateVisitActionResponse {
  success: boolean;
  message?: string;
  data?: TaskAction;
}

export interface Patient {
  patient_id: string;
  uhid: string;
  is_verified: boolean | null;
  verification_escalation_status: string;
  verification_notes: string | null;
  escalation_status: string;
  escalation_level: string;
  phi: PatientPHI;
  workflow_type: string | null;
  workflow_status: string | null;
  workflow_sub_status: string | null;
  last_visit: LastVisit;
  visits: Visit[];
  task_actions: TaskAction[];
  clinical_summary: ClinicalSummary;
  appointments: Appointment[];
  call_history: CallHistory[];
  bookmarked: boolean | null;
  agent_worked_status: string | null;
  follow_up_date: string | null;
  workflows?: WorkflowConfig[]; // Array of workflow configurations from API
}

export interface PatientProfileResponse {
  data: {
    patient: Patient;
  };
}

// API Response wrapper
export interface PatientProfileApiResponse {
  success: boolean;
  data?: {
    patient: Patient;
  };
  error?: string;
}
