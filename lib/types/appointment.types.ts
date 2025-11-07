/**
 * Appointment API Types
 * Types for appointment-related operations
 */

export interface ActionItem {
  action_id?: string;
  title?: string;
  description?: string;
  status?: string;
  [key: string]: unknown;
}

export interface RescheduleAppointmentRequest {
  reschedule_at: string; // ISO 8601 datetime string
  remarks?: string;
  action_items?: ActionItem[];
}

export interface RescheduleAppointmentResponse {
  success: boolean;
  message?: string;
  data?: {
    appointment_id: string;
    reschedule_at: string;
    remarks?: string;
    action_items?: ActionItem[];
    updated_at?: string;
  };
}

export interface CancelAppointmentRequest {
  remarks?: string;
}

export interface CancelAppointmentResponse {
  success: boolean;
  message?: string;
  data?: {
    appointment_id: string;
    status?: string;
    remarks?: string;
    cancelled_at?: string;
  };
}

export type SchedulingType = "SIMPLE" | "COMPLEX" | "RECURRING";
export type DayOfWeek = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

export interface CreateScheduleRequest {
  patient_id: string;
  visit_action_id: string;
  task_type_id: string;
  scheduling_type: SchedulingType;
  start_date: string; // Format: "YYYY-MM-DD"
  start_time: string; // Format: "HH:MM:SS"
  duration_minutes: number;
  total_sessions: number;
  gap_days: number;
  skip_days: DayOfWeek[];
  location: string;
  notes?: string;
}

export interface ScheduleSession {
  session_number: number;
  scheduled_date: string;
  scheduled_time: string;
  status?: string;
  appointment_id?: string;
}

export interface CreateScheduleResponse {
  success: boolean;
  message?: string;
  data?: {
    schedule_id: string;
    patient_id: string;
    visit_action_id: string;
    task_type_id: string;
    scheduling_type: SchedulingType;
    total_sessions: number;
    sessions?: ScheduleSession[];
    created_at?: string;
  };
}
