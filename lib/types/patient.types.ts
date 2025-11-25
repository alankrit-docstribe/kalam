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
  file_type?: string; // MIME type (e.g., "application/pdf", "image/jpeg")
}

export interface PrescriptionImage {
  prescription_id: string;
  image_urls: string[];
  uploaded_by?: string;
  file_types?: string[]; // MIME types corresponding to image_urls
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
  action_text?: string;
  due_date: string;
  status_action_date?: string; // Last action timestamp used as scheduling fallback
  associated_appointment_id: string;
  status: string;
  workflow_status?: string;
  source: string;
  revenue_potential: number;
  workflow_type: string | null;
  description: string;
  evidence: string;
  title: string;
  follow_up_date?: string; // Follow-up date for task scheduling
  created_at?: string;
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

export interface IPPotential {
  reasoning: string;
  clinical_note: string;
  ip_potential_flag: boolean;
  possible_duration_days: number;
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

export interface CarePlanFilters {
  edd: string | null;
  lmp: string | null;
  gravida: number | null;
  para: number | null;
  live: number | null;
  abortion: number | null;
  death: number | null;
  emp: number | null;
  pregnancy_confirmed: boolean | null;
}

export interface PregnancyDating {
  inference_notes: string[];
  edd: string;
  ga_weeks: string;
  lmp: string;
  raw_ga_text: string;
  trimester: string;
}

export interface ANCRisk {
  risk_category: string;
}

export interface PregnancyEvidence {
  obstetric_markers: string[];
}

export interface CallDerivedInsights {
  churn_risk: "low" | "medium" | "high" | null;
  is_pregnant: boolean | null;
  blocker_code: string | null;
  payment_mode: string | null;
  journey_stage: string | null;
  priority_score: number | null;
  conversion_flag: boolean | null;
  revenue_segment: string | null;
  commitment_level: string | null;
  has_scans_booked: boolean | null;
  next_action_date: string | null; // ISO date
  next_action_type: string | null;
  package_interest: string | null;
  follow_up_required: boolean | null;
  next_action_window: string | null;
  has_delivery_booked: boolean | null;
}

export interface ClinicalSummary {
  meta: ClinicalMeta;
  chronic_flag: ChronicFlag;
  ip_potential?: IPPotential;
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
  pregnancy_dating: PregnancyDating[];
  anc_risk: ANCRisk[];
  pregnancy_evidence: PregnancyEvidence[];
  call_derived_analytics: CallDerivedInsights[];
}

export interface Appointment {
  // Define appointment structure as needed
  appointment_id?: string;
  appointment_date?: string;
  appointment_code?: string;
  doctor_name?: string;
  department?: string;
  status?: string;
  actions?: TaskAction[];
}

export interface AppointmentData {
  visit_action_id: string[]; // Task IDs
  appointment_date: string; // ISO 8601 datetime string
}

export interface CallHistoryMetaData {
  call_duration?: string;
  agent_name?: string;
  call_type?: string;
  task_name?: string; // Legacy fallback for task name
  selected_actions?: string[]; // Array of task action IDs that were selected for this call
  appointment_data?: AppointmentData;

  [key: string]:
    | string
    | number
    | boolean
    | string[]
    | undefined
    | AppointmentData; // Allow additional metadata fields including arrays
}

export interface CallDerivedAnalytics {
  churn_risk?: string | null;
  is_pregnant?: boolean | null;
  blocker_code?: string | null;
  payment_mode?: string | null;
  journey_stage?: string | null;
  priority_score?: number | null;
  conversion_flag?: boolean | null;
  revenue_segment?: string | null;
  commitment_level?: string | null;
  has_scans_booked?: boolean | null;
  next_action_date?: string | null;
  next_action_type?: string | null;
  package_interest?: string | null;
  follow_up_required?: boolean | null;
  next_action_window?: string | null;
  has_delivery_booked?: boolean | null;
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
  config?: {
    label?: string;
    description?: string;
    is_visible?: boolean;
    is_secondary?: boolean;
    actions?: string[];
  };
  child_statuses?: WorkflowStatus[]; // Sub-statuses for hierarchical statuses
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
  care_plan_filters?: Partial<CarePlanFilters>;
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

// Visit Action Create Types
export interface CreateVisitActionRequest {
  patient_id: string;
  title: string;
  task_type: string;
  follow_up_date?: string;
  status?: string;
}

export interface CreateVisitActionResponse {
  success: boolean;
  message?: string;
  data?: TaskAction;
}

// Patient Search Types
export interface PatientSearchParams {
  q: string; // Search query
  page?: number;
  page_size?: number;
  workflow?: string; // Filter by workflow (opd, ipd, cancer_workflow)
  bucket?: string; // Filter by bucket/status code
  action_type?: string; // Filter by task/action type
}

export interface PatientSearchResult {
  patient_id: string;
  uhid: string;
  status: string;
  sub_status: string;
  follow_up_date: string;
  is_verified: boolean;
  created_at: string;
  uploaded_by: string | null;
  agent_worked_status: string;
  bookmarked: boolean;
  phi: PatientPHI;
  clinical_summary: ClinicalSummary;
  visit: Visit | null;
  workflow_code: string;
  task_count: number | null;
  highest_urgency: string | null;
  earliest_due_date: string | null;
}

export interface PatientSearchResponse {
  success: boolean;
  data?: {
    patients: PatientSearchResult[];
    total_count: number;
    page: number;
    page_size: number;
    total_pages: number;
  };
  message?: string;
  error?: string;
}

export interface Patient {
  patient_id: string;
  uhid: string;
  client_uhid: string;
  is_verified: boolean | null;
  verification_escalation_status: string;
  verification_notes: string | null;
  escalation_status: string;
  escalation_level: string;
  phi: PatientPHI;
  workflow_code: string | null; // workflow_code to match with workflows from auth context
  workflow_status: string | null;
  workflow_sub_status: string | null;
  last_visit: LastVisit;
  visits: Visit[];
  task_actions: TaskAction[];
  clinical_summary: ClinicalSummary;
  care_plan_filters?: CarePlanFilters; // Gynae/Obstetrics specific data
  appointments: Appointment[];
  call_history: CallHistory[];
  call_derived_analytics?: CallDerivedAnalytics;
  bookmarked: boolean | null;
  agent_worked_status: string | null;
  follow_up_date: string | null;
  schedules?: Schedule[]; // Array of schedules for the patient
  uploaded_by?: string | null;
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

// Schedule API Types
export interface ScheduleOccurrence {
  id: string;
  schedule_id: string;
  session_number: number;
  scheduled_date: string;
  scheduled_time: string;
  original_date: string;
  status: string;
  appointment_id: string;
  appointment?: {
    id: string;
    patient_id: string;
    doctor_id: string | null;
    status: string;
    appointment_date: string;
    appointment_code: string | null;
    notes: string | null;
    rescheduled_from_appointment_id: string | null;
    reschedule_count: number;
    completed_at: string | null;
    completed_by_id: string | null;
    cancelled_at: string | null;
    cancelled_by_id: string | null;
    cancellation_reason: string | null;
    no_show_at: string | null;
    marked_by_id: string | null;
    created_at: string;
    updated_at: string;
  };
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Schedule {
  schedule_id?: string;
  id?: string;
  schedule_code?: string;
  schedule_name?: string;
  patient_id?: string;
  task_type_id?: string;
  workflow_id?: string;
  visit_action_id?: string;
  start_date?: string;
  start_time?: string;
  expected_end_date?: string;
  actual_end_date?: string;
  scheduling_type?: "SIMPLE" | "WEEKLY" | "WEEKLY_PATTERN" | "CUSTOM";
  total_sessions?: number;
  completed_sessions?: number;
  cancelled_sessions?: number;
  skipped_sessions?: number;
  gap_days?: number;
  skip_days?: string[];
  weekly_pattern?: string[];
  number_of_weeks?: number;
  status?: "ACTIVE" | "COMPLETED" | "CANCELLED";
  duration_minutes?: number;
  location?: string;
  notes?: string;
  created_by_id?: string;
  created_at?: string;
  updated_at?: string;
  occurrences?: ScheduleOccurrence[];
}

export interface CreateScheduleRequest {
  patient_id: string;
  task_type_id: string;
  visit_action_id: string;
  workflow_id?: string;
  schedule_name: string;
  start_date: string;
  start_time: string;
  scheduling_type: "SIMPLE" | "WEEKLY" | "WEEKLY_PATTERN" | "CUSTOM";
  total_sessions: number;
  gap_days: number;
  skip_days?: string[];
  weekly_pattern?: string[];
  number_of_weeks?: number;
  duration_minutes: number;
  location?: string;
  notes?: string;
}

export interface CreateScheduleResponse {
  success: boolean;
  message: string;
  data: Schedule;
}
