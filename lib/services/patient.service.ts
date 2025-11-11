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
  CreateVisitActionRequest,
  CreateVisitActionResponse,
  PatientSearchParams,
  PatientSearchResponse,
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
    // console.log("[Patient Service] Updating patient profile", {
    //   patientId,
    //   profileData,
    // });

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

    // console.log(
    //   "[Patient Service] Patient profile updated successfully:",
    //   data
    // );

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
    // console.log("[Patient Service] Updating visit action", {
    //   actionId,
    //   actionData,
    // });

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

    // console.log(
    //   "[Patient Service] Visit action updated successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error(
      "[Patient Service] Error updating visit action:",
      error
    );
    throw error;
  }
}

/**
 * Create a new visit action (task) for a patient
 * @param actionData - The data required to create the task
 * @returns Response containing the created visit action
 */
export async function createVisitAction(
  actionData: CreateVisitActionRequest
): Promise<CreateVisitActionResponse> {
  try {
    // console.log("[Patient Service] Creating visit action", actionData);

    const response = await fetchWithAuth(`/api/visit-actions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(actionData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Patient Service] Failed to create visit action:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to create visit action with status: ${response.status}`
      );
    }

    const data: CreateVisitActionResponse = await response.json();

    // console.log(
    //   "[Patient Service] Visit action created successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error("[Patient Service] Error creating visit action:", error);
    throw error;
  }
}

/**
 * Search for patients by query string
 * @param params - Search parameters (query, page, page_size)
 * @returns Response containing matching patients with pagination info
 */
export async function searchPatients(
  params: PatientSearchParams
): Promise<PatientSearchResponse> {
  try {
    const { q, page = 1, page_size = 20, workflow, bucket, action_type } = params;

    if (!q || q.trim().length === 0) {
      throw new Error("Search query is required");
    }

    // console.log("[Patient Service] Searching patients", {
    //   query: q,
    //   page,
    //   page_size,
    //   workflow,
    //   bucket,
    //   action_type,
    // });

    // Build query string
    const queryParams = new URLSearchParams({
      q: q.trim(),
      page: page.toString(),
      page_size: page_size.toString(),
    });

    // Add optional filters
    if (workflow) queryParams.set("workflow", workflow);
    if (bucket) queryParams.set("bucket", bucket);
    if (action_type) queryParams.set("action_type", action_type);

    const response = await fetchWithAuth(
      `/api/patients/search?${queryParams.toString()}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Patient Service] Failed to search patients:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to search patients with status: ${response.status}`
      );
    }

    const data: PatientSearchResponse = await response.json();

    // console.log("[Patient Service] Patient search completed successfully:", {
    //   totalCount: data.data?.total_count,
    //   resultsCount: data.data?.patients.length,
    //   page: data.data?.page,
    // });

    return data;
  } catch (error) {
    console.error("[Patient Service] Error searching patients:", error);
    throw error;
  }
}
