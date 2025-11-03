/**
 * Patient API Service
 * Handles patient profile operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import type {
  UpdatePatientProfileRequest,
  UpdatePatientProfileResponse,
  UpdateVisitActionRequest,
  UpdateVisitActionResponse,
} from "@/lib/types/patient.types";

/**
 * Update patient profile information
 * @param patientId - The patient ID
 * @param profileData - The profile data to update (name, age, phone)
 * @returns Response containing the updated patient profile
 */
export async function updatePatientProfile(
  patientId: string,
  profileData: UpdatePatientProfileRequest
): Promise<UpdatePatientProfileResponse> {
  try {
    console.log("[Patient Service] Updating patient profile", {
      patientId,
      profileData,
    });

    const response = await fetchWithAuth(`/api/patients/${patientId}/profile`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(profileData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Patient Service] Failed to update patient profile:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to update patient profile with status: ${response.status}`
      );
    }

    const data: UpdatePatientProfileResponse = await response.json();

    console.log(
      "[Patient Service] Patient profile updated successfully:",
      data
    );

    return data;
  } catch (error) {
    console.error(
      "[Patient Service] Error updating patient profile:",
      error
    );
    throw error;
  }
}

/**
 * Update visit action (task) information
 * @param actionId - The visit action ID
 * @param actionData - The action data to update (title)
 * @returns Response containing the updated visit action
 */
export async function updateVisitAction(
  actionId: string,
  actionData: UpdateVisitActionRequest
): Promise<UpdateVisitActionResponse> {
  try {
    console.log("[Patient Service] Updating visit action", {
      actionId,
      actionData,
    });

    const response = await fetchWithAuth(`/api/visit-actions/${actionId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(actionData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Patient Service] Failed to update visit action:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to update visit action with status: ${response.status}`
      );
    }

    const data: UpdateVisitActionResponse = await response.json();

    console.log(
      "[Patient Service] Visit action updated successfully:",
      data
    );

    return data;
  } catch (error) {
    console.error(
      "[Patient Service] Error updating visit action:",
      error
    );
    throw error;
  }
}
