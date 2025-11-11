/**
 * Appointment API Service
 * Handles appointment-related operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import type {
  RescheduleAppointmentRequest,
  RescheduleAppointmentResponse,
  CancelAppointmentRequest,
  CancelAppointmentResponse,
  CreateScheduleRequest,
  CreateScheduleResponse,
} from "@/lib/types/appointment.types";

/**
 * Reschedule an appointment
 * @param appointmentId - The appointment ID to reschedule
 * @param rescheduleData - The reschedule data (reschedule_at, remarks, action_items)
 * @returns Response containing the rescheduled appointment details
 */
export async function rescheduleAppointment(
  appointmentId: string,
  rescheduleData: RescheduleAppointmentRequest
): Promise<RescheduleAppointmentResponse> {
  try {
    // console.log("[Appointment Service] Rescheduling appointment", {
    //   appointmentId,
    //   rescheduleData,
    // });

    const response = await fetchWithAuth(
      `/api/v1/appointments/${appointmentId}/reschedule`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(rescheduleData),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Appointment Service] Failed to reschedule appointment:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to reschedule appointment with status: ${response.status}`
      );
    }

    const data: RescheduleAppointmentResponse = await response.json();

    // console.log(
    //   "[Appointment Service] Appointment rescheduled successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error(
      "[Appointment Service] Error rescheduling appointment:",
      error
    );
    throw error;
  }
}

/**
 * Cancel an appointment
 * @param appointmentId - The appointment ID to cancel
 * @param cancelData - The cancellation data (remarks)
 * @returns Response containing the cancelled appointment details
 */
export async function cancelAppointment(
  appointmentId: string,
  cancelData: CancelAppointmentRequest
): Promise<CancelAppointmentResponse> {
  try {
    // console.log("[Appointment Service] Cancelling appointment", {
    //   appointmentId,
    //   cancelData,
    // });

    const response = await fetchWithAuth(
      `/api/v1/appointments/${appointmentId}/cancel`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(cancelData),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Appointment Service] Failed to cancel appointment:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to cancel appointment with status: ${response.status}`
      );
    }

    const data: CancelAppointmentResponse = await response.json();

    // console.log(
    //   "[Appointment Service] Appointment cancelled successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error(
      "[Appointment Service] Error cancelling appointment:",
      error
    );
    throw error;
  }
}

/**
 * Create a schedule with multiple sessions
 * @param scheduleData - The schedule data (patient_id, visit_action_id, task_type_id, etc.)
 * @returns Response containing the created schedule details with sessions
 */
export async function createSchedule(
  scheduleData: CreateScheduleRequest
): Promise<CreateScheduleResponse> {
  try {
    // console.log("[Appointment Service] Creating schedule", {
    //   scheduleData,
    // });

    const response = await fetchWithAuth(
      `/api/v1/scheduling/schedules`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(scheduleData),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Appointment Service] Failed to create schedule:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to create schedule with status: ${response.status}`
      );
    }

    const data: CreateScheduleResponse = await response.json();

    // console.log(
    //   "[Appointment Service] Schedule created successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error(
      "[Appointment Service] Error creating schedule:",
      error
    );
    throw error;
  }
}
