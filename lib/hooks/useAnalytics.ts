import { useState, useEffect } from 'react';

export interface AnalyticsData {
  window: {
    start: string | null;
    end: string | null;
  };
  prescriptions: {
    failed: number;
    completed: number;
    total: number;
  };
  uploaders: Array<{
    name: string;
    phone: string;
    uploads: number;
  }>;
  tasks: Array<{
    task_type_code: string;
    total_tasks: number;
    total_revenue: number;
    by_status: Record<string, number>;
  }>;
  obstetrics: Array<{
    stage: string;
    patient_count: number;
    total_tasks: number;
    open_tasks: number;
    total_revenue: number;
    open_revenue: number;
  }>;
  obstetrics_risk: {
    by_risk_category: Array<{
      risk_category: string;
      patient_count: number;
      total_tasks: number;
      open_tasks: number;
      total_revenue: number;
      open_revenue: number;
      red_flag_patients: number;
      care_gap_patients: number;
    }>;
    by_trimester_and_risk: Array<{
      risk_category: string;
      patient_count: number;
      total_tasks: number;
      open_tasks: number;
      total_revenue: number;
      open_revenue: number;
      red_flag_patients: number;
      care_gap_patients: number;
      trimester: string;
    }>;
  };
  high_risk: {
    chips: Array<{
      risk_category: string;
      label: string;
      patient_count: number;
    }>;
    lists: {
      high: Array<{
        patient_id: string;
        name: string;
        uhid: string;
        phone: string | null;
        summary_type: string;
        risk_category: string;
        context_type: string | null;
        trimester: string | null;
        overall_risk_score: number | null;
        risk_tags: string[];
        badges: string[];
        flags: string[];
        red_flag_present: boolean | null;
        task_count: number;
        open_tasks: number;
        total_revenue: number;
        open_revenue: number;
      }>;
    };
  };
  tasks_clinical_risk: Array<{
    task_type_code: string;
    risk_category: string;
    total_tasks: number;
    open_tasks: number;
    total_revenue: number;
    open_revenue: number;
    top_risk_factors: Array<[string, number]>;
    top_badges: Array<[string, number]>;
    top_flags: Array<[string, number]>;
  }>;
}

interface ApiResponse {
  data: {
    window: {
      start: string | null;
      end: string | null;
    };
    prescriptions: {
      failed: number;
      completed: number;
      total: number;
    };
    uploaders: Array<{
      name: string;
      phone: string;
      uploads: number;
    }>;
    tasks: Array<{
      task_type_code: string;
      total_tasks: number;
      total_revenue: number;
      by_status: Record<string, number>;
    }>;
    obstetrics: Array<{
      stage: string;
      patient_count: number;
      total_tasks: number;
      open_tasks: number;
      total_revenue: number;
      open_revenue: number;
    }>;
    obstetrics_risk: {
      by_risk_category: Array<{
        risk_category: string;
        patient_count: number;
        total_tasks: number;
        open_tasks: number;
        total_revenue: number;
        open_revenue: number;
        red_flag_patients: number;
        care_gap_patients: number;
      }>;
      by_trimester_and_risk: Array<{
        risk_category: string;
        patient_count: number;
        total_tasks: number;
        open_tasks: number;
        total_revenue: number;
        open_revenue: number;
        red_flag_patients: number;
        care_gap_patients: number;
        trimester: string;
      }>;
    };
    high_risk: {
      chips: Array<{
        risk_category: string;
        label: string;
        patient_count: number;
      }>;
      lists: {
        high: Array<{
          patient_id: string;
          name: string;
          uhid: string;
          phone: string | null;
          summary_type: string;
          risk_category: string;
          context_type: string | null;
          trimester: string | null;
          overall_risk_score: number | null;
          risk_tags: string[];
          badges: string[];
          flags: string[];
          red_flag_present: boolean | null;
          task_count: number;
          open_tasks: number;
          total_revenue: number;
          open_revenue: number;
        }>;
      };
    };
    tasks_clinical_risk: Array<{
      task_type_code: string;
      risk_category: string;
      total_tasks: number;
      open_tasks: number;
      total_revenue: number;
      open_revenue: number;
      top_risk_factors: Array<{
        label: string;
        count: number;
      }>;
      top_badges: Array<{
        label: string;
        count: number;
      }>;
      top_flags: Array<{
        label: string;
        count: number;
      }>;
    }>;
  };
}

interface UseAnalyticsReturn {
  data: AnalyticsData | null;
  loading: boolean;
  error: string | null;
  refetch: (fromDate: string, toDate: string) => Promise<void>;
}

export function useAnalytics(initialFromDate: string, initialToDate: string): UseAnalyticsReturn {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async (fromDate: string, toDate: string) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/analytics?from_date=${fromDate}&to_date=${toDate}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch analytics: ${response.statusText}`);
      }

      const result: ApiResponse = await response.json();

      // Transform tasks_clinical_risk data from objects to tuples
      const transformedData: AnalyticsData = {
        ...result.data,
        tasks_clinical_risk: result.data.tasks_clinical_risk.map(task => ({
          ...task,
          top_risk_factors: task.top_risk_factors.map(item => [item.label, item.count] as [string, number]),
          top_badges: task.top_badges.map(item => [item.label, item.count] as [string, number]),
          top_flags: task.top_flags.map(item => [item.label, item.count] as [string, number]),
        })),
      };

      setData(transformedData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(initialFromDate, initialToDate);
  }, [initialFromDate, initialToDate]);

  return {
    data,
    loading,
    error,
    refetch: fetchAnalytics,
  };
}
