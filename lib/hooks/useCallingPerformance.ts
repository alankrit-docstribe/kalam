import { useState, useEffect } from 'react';

export interface CallingPerformanceItem {
  task_type_code: string;
  bucket: string;
  agent_id: string;
  agent_name: string;
  assigned_count: number;
  called_count: number;
  booking_count: number;
  completed_count: number;
}

export interface CallingPerformanceData {
  data: CallingPerformanceItem[];
  success: boolean;
  message: string;
}

interface UseCallingPerformanceReturn {
  data: CallingPerformanceData | null;
  loading: boolean;
  error: string | null;
  refetch: (fromDate: string, toDate: string) => Promise<void>;
}

export function useCallingPerformance(
  initialFromDate: string,
  initialToDate: string
): UseCallingPerformanceReturn {
  const [data, setData] = useState<CallingPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCallingPerformance = async (fromDate: string, toDate: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/analytics/calling-performance?from_date=${fromDate}&to_date=${toDate}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch calling performance: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('[useCallingPerformance] Data received - items count:', result?.data?.length || 0);
      console.log('[useCallingPerformance] Full data:', result);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching calling performance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCallingPerformance(initialFromDate, initialToDate);
  }, [initialFromDate, initialToDate]);

  return {
    data,
    loading,
    error,
    refetch: fetchCallingPerformance,
  };
}
