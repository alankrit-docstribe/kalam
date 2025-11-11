/**
 * Call History API Service
 * Handles call history creation and retrieval operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import type {
  CallHistory,
  CreateCallHistoryRequest,
} from "@/lib/types/patient.types";

export interface CreateCallHistoryResponse {
  success: boolean;
  message?: string;
  data?: {
    call_history?: CallHistory;
    call_id?: string;
  };
  call_id?: string;
}

export interface GetCallHistoryResponse {
  success: boolean;
  data?: {
    call_history?: CallHistory[];
    total?: number;
    page?: number;
    limit?: number;
  };
  call_history?: CallHistory[];
  total?: number;
  page?: number;
  limit?: number;
  message?: string;
}

export interface CallHistoryFilters {
  patient_id?: string;
  call_status?: string;
  page?: number;
  page_size?: number;
  start_date?: string;
  end_date?: string;
}

/**
 * Create a new call history entry
 * @param callData - The call history data to create
 * @returns Response containing the created call history
 */
export async function createCallHistory(
  callData: CreateCallHistoryRequest
): Promise<CreateCallHistoryResponse> {
  try {
    // console.log("[Call History Service] Creating call history entry", callData);

    const response = await fetchWithAuth("/api/call_history", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(callData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Call History Service] Failed to create call history:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to create call history with status: ${response.status}`
      );
    }

    const data: CreateCallHistoryResponse = await response.json();

    // console.log(
    //   "[Call History Service] Call history created successfully:",
    //   data
    // );

    return data;
  } catch (error) {
    console.error(
      "[Call History Service] Error creating call history:",
      error
    );
    throw error;
  }
}

/**
 * Get call history entries with optional filters
 * @param filters - Optional filters for call history
 * @returns Response containing call history entries
 */
export async function getCallHistory(
  filters?: CallHistoryFilters
): Promise<GetCallHistoryResponse> {
  try {
    // console.log("[Call History Service] Fetching call history", filters);

    // Build query string
    const qs = new URLSearchParams();
    if (filters?.patient_id) {
      qs.set("patient_id", filters.patient_id);
    }
    if (filters?.call_status) {
      qs.set("call_status", filters.call_status);
    }
    if (filters?.page) {
      qs.set("page", filters.page.toString());
    }
    if (filters?.page_size) {
      qs.set("page_size", filters.page_size.toString());
    }
    if (filters?.start_date) {
      qs.set("start_date", filters.start_date);
    }
    if (filters?.end_date) {
      qs.set("end_date", filters.end_date);
    }

    const url = `/api/call_history${qs.toString() ? `?${qs.toString()}` : ""}`;

    const response = await fetchWithAuth(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Call History Service] Failed to fetch call history:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to fetch call history with status: ${response.status}`
      );
    }

    const data: GetCallHistoryResponse = await response.json();

    // console.log(
    //   "[Call History Service] Raw API response:",
    //   JSON.stringify(data, null, 2)
    // );

    // Normalize the response to handle multiple backend formats
    let callHistory: CallHistory[] = [];
    let total = 0;

    if (data.data?.call_history) {
      // Format 1: { success: true, data: { call_history: [], total: n } }
      // console.log(
      //   "[Call History Service] Using Format 1 (data.data.call_history)"
      // );
      callHistory = data.data.call_history;
      total = data.data.total || callHistory.length;
    } else if (data.call_history) {
      // Format 2: { success: true, call_history: [], total: n }
      // console.log("[Call History Service] Using Format 2 (data.call_history)");
      callHistory = data.call_history;
      total = data.total || callHistory.length;
    } else {
      console.warn(
        "[Call History Service] No call history found in response. Response keys:",
        Object.keys(data)
      );
    }

    console.log("[Call History Service] Call history fetched successfully:", {
      total,
      count: callHistory.length,
    });

    // Return normalized format
    return {
      success: data.success,
      data: {
        call_history: callHistory,
        total,
        page: data.page || data.data?.page,
        limit: data.limit || data.data?.limit,
      },
      message: data.message,
    };
  } catch (error) {
    console.error(
      "[Call History Service] Error fetching call history:",
      error
    );
    throw error;
  }
}

/**
 * Get call history for a specific patient
 * @param patientId - The patient ID
 * @returns Response containing call history entries for the patient
 */
export async function getPatientCallHistory(
  patientId: string
): Promise<GetCallHistoryResponse> {
  return getCallHistory({ patient_id: patientId });
}
