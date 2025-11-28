import { fetchWithAuth } from "@/lib/utils/api-client";

export const AnalyticsService = {
  async getCallPerformance(startDate: string, endDate: string, signal?: AbortSignal) {
    const response = await fetchWithAuth(
      `/api/analytics/call_performance?start_date=${startDate}&end_date=${endDate}`,
      { signal }
    );
    if (!response.ok) throw new Error("Failed to fetch call performance");
    return response.json();
  },

  async getPrescriptionUploads(startDate: string, endDate: string) {
    const response = await fetchWithAuth(
      `/api/analytics/prescription_uploads?start_date=${startDate}&end_date=${endDate}`
    );
    if (!response.ok) throw new Error("Failed to fetch prescription uploads");
    return response.json();
  },
};
