/**
 * Schedule API Service
 * Handles schedule creation and management operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import type {
  CreateScheduleRequest,
  CreateScheduleResponse,
} from "@/lib/types/patient.types";

/**
 * Create a new schedule for a patient
 * @param scheduleData - The schedule data
 * @returns Response containing the created schedule with occurrences
 */
export async function createSchedule(
  scheduleData: CreateScheduleRequest
): Promise<CreateScheduleResponse> {
  try {
    // console.log("[Schedule Service] Creating schedule", {
    //   scheduleData,
    // });

    const response = await fetchWithAuth(`/api/schedules`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(scheduleData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Schedule Service] Failed to create schedule:", {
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

    // console.log("[Schedule Service] Schedule created successfully:", data);

    return data;
  } catch (error) {
    console.error("[Schedule Service] Error creating schedule:", error);
    throw error;
  }
}
