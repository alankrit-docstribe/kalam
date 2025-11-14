import { useState, useEffect, useMemo } from 'react';

export interface CallingPerformanceItem {
  task_type_code: string;
  bucket: string;
  agent_id: string;
  agent_name: string;
  assigned_count: number;
  called_count: number;
  booking_count: number;
  completed_count: number;
  call_derived_summary?: {
    journey_stage?: { [key: string]: number };
    package_interest?: { [key: string]: number };
    churn_risk?: { [key: string]: number };
    conversion_flag?: { [key: string]: number };
    blocker_code?: { [key: string]: number };
    payment_mode?: { [key: string]: number };
    commitment_level?: { [key: string]: number };
    priority_distribution?: { [key: string]: number };
    revenue_segment?: { [key: string]: number };
    booking_status?: { [key: string]: number };
  };
}

export interface CallDerivedMetrics {
  churn_risk: {
    high: number;
    medium: number;
    low: number;
  };
  journey_stage: {
    [stage: string]: number;
  };
  blocker_code: {
    [blocker: string]: number;
  };
  payment_mode: {
    insurance: number;
    cash: number;
    unknown: number;
  };
  package_interest: {
    [packageType: string]: number;
  };
  commitment_level: {
    hard_date: number;
    soft_commitment: number;
    exploring: number;
    undecided: number;
  };
  priority_distribution: {
    high: number;
    medium: number;
    low: number;
  };
  conversion_metrics: {
    total_patients: number;
    conversion_flag_true: number;
    conversion_rate: number;
    follow_up_required: number;
  };
  revenue_segment: {
    [segment: string]: number;
  };
  booking_status: {
    has_scans_booked: number;
    has_delivery_booked: number;
    no_bookings: number;
  };
}

export interface CallingPerformanceData {
  data: CallingPerformanceItem[];
  call_derived_analytics?: CallDerivedMetrics;
  success: boolean;
  message: string;
}

interface UseCallingPerformanceReturn {
  data: CallingPerformanceData | null;
  loading: boolean;
  error: string | null;
  refetch: (fromDate: string, toDate: string) => Promise<void>;
}

// Helper function to aggregate call_derived_summary from all items
function aggregateCallDerivedMetrics(items: CallingPerformanceItem[]): CallDerivedMetrics | null {
  const aggregated: CallDerivedMetrics = {
    churn_risk: { high: 0, medium: 0, low: 0 },
    journey_stage: {},
    blocker_code: {},
    payment_mode: { insurance: 0, cash: 0, unknown: 0 },
    package_interest: {},
    commitment_level: { hard_date: 0, soft_commitment: 0, exploring: 0, undecided: 0 },
    priority_distribution: { high: 0, medium: 0, low: 0 },
    conversion_metrics: { total_patients: 0, conversion_flag_true: 0, conversion_rate: 0, follow_up_required: 0 },
    revenue_segment: {},
    booking_status: { has_scans_booked: 0, has_delivery_booked: 0, no_bookings: 0 },
  };

  let hasData = false;
  let totalPatients = 0;
  let conversionTrue = 0;

  items.forEach(item => {
    const summary = item.call_derived_summary;
    if (!summary || Object.keys(summary).length === 0) return;

    hasData = true;

    // Aggregate churn_risk
    if (summary.churn_risk) {
      Object.entries(summary.churn_risk).forEach(([key, value]) => {
        const normalizedKey = key.toLowerCase() as 'high' | 'medium' | 'low';
        if (aggregated.churn_risk[normalizedKey] !== undefined) {
          aggregated.churn_risk[normalizedKey] += value;
        }
        totalPatients += value;
      });
    }

    // Aggregate journey_stage
    if (summary.journey_stage) {
      Object.entries(summary.journey_stage).forEach(([key, value]) => {
        aggregated.journey_stage[key] = (aggregated.journey_stage[key] || 0) + value;
      });
    }

    // Aggregate package_interest
    if (summary.package_interest) {
      Object.entries(summary.package_interest).forEach(([key, value]) => {
        aggregated.package_interest[key] = (aggregated.package_interest[key] || 0) + value;
      });
    }

    // Aggregate conversion_flag
    if (summary.conversion_flag) {
      Object.entries(summary.conversion_flag).forEach(([key, value]) => {
        if (key === 'true') conversionTrue += value;
      });
    }

    // Aggregate blocker_code
    if (summary.blocker_code) {
      Object.entries(summary.blocker_code).forEach(([key, value]) => {
        aggregated.blocker_code[key] = (aggregated.blocker_code[key] || 0) + value;
      });
    }

    // Aggregate payment_mode
    if (summary.payment_mode) {
      Object.entries(summary.payment_mode).forEach(([key, value]) => {
        const normalizedKey = key.toLowerCase() as 'insurance' | 'cash' | 'unknown';
        if (aggregated.payment_mode[normalizedKey] !== undefined) {
          aggregated.payment_mode[normalizedKey] += value;
        }
      });
    }

    // Aggregate commitment_level
    if (summary.commitment_level) {
      Object.entries(summary.commitment_level).forEach(([key, value]) => {
        const normalizedKey = key.toLowerCase().replace(/ /g, '_') as keyof typeof aggregated.commitment_level;
        if (aggregated.commitment_level[normalizedKey] !== undefined) {
          aggregated.commitment_level[normalizedKey] += value;
        }
      });
    }

    // Aggregate priority_distribution
    if (summary.priority_distribution) {
      Object.entries(summary.priority_distribution).forEach(([key, value]) => {
        const normalizedKey = key.toLowerCase() as 'high' | 'medium' | 'low';
        if (aggregated.priority_distribution[normalizedKey] !== undefined) {
          aggregated.priority_distribution[normalizedKey] += value;
        }
      });
    }

    // Aggregate revenue_segment
    if (summary.revenue_segment) {
      Object.entries(summary.revenue_segment).forEach(([key, value]) => {
        aggregated.revenue_segment[key] = (aggregated.revenue_segment[key] || 0) + value;
      });
    }

    // Aggregate booking_status
    if (summary.booking_status) {
      Object.entries(summary.booking_status).forEach(([key, value]) => {
        const normalizedKey = key.toLowerCase().replace(/ /g, '_') as keyof typeof aggregated.booking_status;
        if (aggregated.booking_status[normalizedKey] !== undefined) {
          aggregated.booking_status[normalizedKey] += value;
        }
      });
    }
  });

  if (!hasData) return null;

  // Calculate conversion metrics
  aggregated.conversion_metrics = {
    total_patients: totalPatients,
    conversion_flag_true: conversionTrue,
    conversion_rate: totalPatients > 0 ? (conversionTrue / totalPatients) * 100 : 0,
    follow_up_required: 0, // This would need to be calculated from actual follow-up data
  };

  return aggregated;
}

export function useCallingPerformance(
  initialFromDate: string,
  initialToDate: string
): UseCallingPerformanceReturn {
  const [rawData, setRawData] = useState<CallingPerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Compute aggregated call_derived_analytics from the raw data
  const data = useMemo(() => {
    if (!rawData) return null;

    const aggregatedMetrics = aggregateCallDerivedMetrics(rawData.data || []);

    return {
      ...rawData,
      call_derived_analytics: aggregatedMetrics || undefined,
    };
  }, [rawData]);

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
      setRawData(result);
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
