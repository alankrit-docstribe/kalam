import { useState, useEffect } from 'react';

export interface LabelCountPercentage {
  label: string;
  count: number;
  percentage: number;
}

export interface UploadersGroup {
  name: string;
  phone: string;
  uploads: number;
}

export interface PediatricData {
  total: LabelCountPercentage;
  op: LabelCountPercentage;
  ip: LabelCountPercentage;
  speciality_congo: LabelCountPercentage;
  op_breakdown: Record<string, LabelCountPercentage>;
  op_statuses?: Record<string, number>;
  ip_statuses?: Record<string, number>;
}

export interface ObsGynaeData {
  total: LabelCountPercentage;
  obstetrics: LabelCountPercentage;
  gynaecology: LabelCountPercentage;
}

export interface ObstetricsData {
  total: LabelCountPercentage;
  trimester: Record<string, LabelCountPercentage>;
  admissions: LabelCountPercentage;
  edd_buckets: Array<{
    bucket: string;
    count: number;
    percentage: number;
  }>;
  other_stages: Record<string, LabelCountPercentage>;
  statuses?: Record<string, number>;
  stage_statuses?: Record<string, Record<string, number>>;
}

export interface GynaeOpData {
  total: LabelCountPercentage;
  multiple_chronic: LabelCountPercentage;
  risk_categories: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  op_breakdown: Record<string, LabelCountPercentage>;
  op_statuses?: Record<string, number>;
}

export interface GynaeData {
  total: LabelCountPercentage;
  op: GynaeOpData;
  ip: LabelCountPercentage;
  ip_statuses?: Record<string, number>;
}

export interface FertilityData {
  count: number;
  percentage_of_gynae: number;
}

export interface AnalyticsData {
  window: {
    start: string | null;
    end: string | null;
  };
  total_prescriptions: number;
  pediatric_prescriptions: number;
  gynae_prescriptions: number;
  uploaders: {
    pediatric: UploadersGroup[];
    gynae: UploadersGroup[];
  };
  pediatric: PediatricData;
  obs_gynae: ObsGynaeData;
  obstetrics: ObstetricsData;
  gynae: GynaeData;
  fertility: FertilityData;
}

interface ApiResponse {
  data: AnalyticsData;
  success: boolean;
  message?: string;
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
      setData(result.data);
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
