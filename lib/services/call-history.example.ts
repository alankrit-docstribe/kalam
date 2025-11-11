/**
 * Call History API - Usage Examples
 *
 * This file demonstrates how to use the call history service
 * in your React components or other parts of the application.
 */

import {
  createCallHistory,
  getCallHistory,
  getPatientCallHistory,
} from "./call-history.service";
import type { CreateCallHistoryRequest } from "@/lib/types/patient.types";

/**
 * Example 1: Create a new call history entry
 */
export async function exampleCreateCallHistory() {
  try {
    const callData: CreateCallHistoryRequest = {
      patient_id: "5163ed5e-66fe-470b-99b7-98807906c3b6",
      call_status: "connected",
      call_reason: "declined",
      call_sub_reason: "declined_others",
      remarks:
        "Patient reported mild improvement in symptoms. Advised to continue medication.",
      follow_up_date: "2025-11-05T10:30:00Z",
      meta_data: {
        call_duration: "7m 42s",
        agent_name: "Nurse Asha",
        call_type: "outbound",
      },
    };

    const response = await createCallHistory(callData);

    // if (response.success) {
    //   console.log("Call history created successfully!");
    //   console.log("Call ID:", response.data?.call_id || response.call_id);
    // }

    return response;
  } catch (error) {
    console.error("Failed to create call history:", error);
    throw error;
  }
}

/**
 * Example 2: Get all call history entries with filters
 */
export async function exampleGetCallHistory() {
  try {
    const response = await getCallHistory({
      call_status: "connected",
      page: 1,
      page_size: 10,
    });

    if (response.success) {
      const callHistoryList = response.data?.call_history || [];
      // console.log(`Found ${callHistoryList.length} call history entries`);

      // callHistoryList.forEach((call) => {
      //   console.log(`Call ${call.call_id}:`, {
      //     status: call.call_status,
      //     reason: call.call_reason,
      //     remarks: call.remarks,
      //   });
      // });
    }

    return response;
  } catch (error) {
    console.error("Failed to fetch call history:", error);
    throw error;
  }
}

/**
 * Example 3: Get call history for a specific patient
 */
export async function exampleGetPatientCallHistory(patientId: string) {
  try {
    const response = await getPatientCallHistory(patientId);

    if (response.success) {
      const callHistoryList = response.data?.call_history || [];
      // console.log(
      //   `Found ${callHistoryList.length} call history entries for patient ${patientId}`
      // );

      return callHistoryList;
    }

    return [];
  } catch (error) {
    console.error("Failed to fetch patient call history:", error);
    throw error;
  }
}

/**
 * Example 4: Using in a React component
 */
export const ReactComponentExample = `
import { useState } from "react";
import { createCallHistory } from "@/lib/services/call-history.service";
import type { CreateCallHistoryRequest } from "@/lib/types/patient.types";

export function CallHistoryForm({ patientId }: { patientId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: CreateCallHistoryRequest) => {
    setLoading(true);
    setError(null);

    try {
      const response = await createCallHistory(formData);

      if (response.success) {
        alert("Call history saved successfully!");
        // Handle success (e.g., redirect, show toast, etc.)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save call history");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      // Collect form data and call handleSubmit
      const formData: CreateCallHistoryRequest = {
        patient_id: patientId,
        call_status: "connected",
        call_reason: "follow_up",
        call_sub_reason: "routine_check",
        remarks: "Patient is doing well",
        follow_up_date: "2025-11-10T10:00:00Z",
        meta_data: {
          call_duration: "5m 30s",
          agent_name: "John Doe",
          call_type: "outbound",
        },
      };
      handleSubmit(formData);
    }}>
      {/* Form fields here */}
      <button type="submit" disabled={loading}>
        {loading ? "Saving..." : "Save Call History"}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
`;

/**
 * Example 5: Using with React Query (TanStack Query)
 */
export const ReactQueryExample = `
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCallHistory, getPatientCallHistory } from "@/lib/services/call-history.service";
import type { CreateCallHistoryRequest } from "@/lib/types/patient.types";

// Query hook for fetching call history
export function usePatientCallHistory(patientId: string) {
  return useQuery({
    queryKey: ["callHistory", patientId],
    queryFn: () => getPatientCallHistory(patientId),
    enabled: !!patientId,
  });
}

// Mutation hook for creating call history
export function useCreateCallHistory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCallHistoryRequest) => createCallHistory(data),
    onSuccess: (data, variables) => {
      // Invalidate and refetch call history for this patient
      queryClient.invalidateQueries({
        queryKey: ["callHistory", variables.patient_id]
      });
    },
  });
}

// Usage in component
export function CallHistoryComponent({ patientId }: { patientId: string }) {
  const { data, isLoading, error } = usePatientCallHistory(patientId);
  const createMutation = useCreateCallHistory();

  const handleCreateCall = () => {
    createMutation.mutate({
      patient_id: patientId,
      call_status: "connected",
      call_reason: "follow_up",
      call_sub_reason: "routine_check",
      remarks: "Routine follow-up call",
    });
  };

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const callHistory = data?.data?.call_history || [];

  return (
    <div>
      <button onClick={handleCreateCall} disabled={createMutation.isPending}>
        {createMutation.isPending ? "Creating..." : "Add Call History"}
      </button>

      <ul>
        {callHistory.map((call) => (
          <li key={call.call_id}>
            {call.call_status} - {call.call_reason} - {call.remarks}
          </li>
        ))}
      </ul>
    </div>
  );
}
`;
