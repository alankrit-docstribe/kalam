'use client'

import { useState } from "react";
import { DashboardHeader } from "@/components/analytics/DashboardHeader";
import { MetricsOverview } from "@/components/analytics/MetricsOverview";
import { TasksBreakdown } from "@/components/analytics/TasksBreakdown";
import { UploadersTable } from "@/components/analytics/UploadersTable";
import { ObstetricsOverview } from "@/components/analytics/ObstetricsOverview";
import { PrescriptionsCard } from "@/components/analytics/PrescriptionsCard";
import { ClinicalRiskOverview } from "@/components/analytics/ClinicalRiskOverview";
import { HighRiskPatients } from "@/components/analytics/HighRiskPatients";
import { CallingPerformance } from "@/components/analytics/CallingPerformance";
import { useAnalytics } from "@/lib/hooks/useAnalytics";
import { useCallingPerformance } from "@/lib/hooks/useCallingPerformance";
import { BarChart3, Phone } from "lucide-react";

// Helper function to get date in YYYY-MM-DD format
function getFormattedDate(daysAgo: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

export default function AnalyticsPage() {
  // Initialize with last 7 days
  const [fromDate, setFromDate] = useState(getFormattedDate(7));
  const [toDate, setToDate] = useState(getFormattedDate(0));
  const [activeTab, setActiveTab] = useState<'overview' | 'performance'>('overview');

  const { data, loading, error, refetch } = useAnalytics(fromDate, toDate);
  const {
    data: performanceData,
    loading: performanceLoading,
    error: performanceError,
    refetch: refetchPerformance
  } = useCallingPerformance(fromDate, toDate);

  const handleDateChange = (from: string, to: string) => {
    const newFromDate = from === '' ? getFormattedDate(7) : from;
    const newToDate = to || getFormattedDate(0);

    setFromDate(newFromDate);
    setToDate(newToDate);
    refetch(newFromDate, newToDate);
    refetchPerformance(newFromDate, newToDate);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-slate-900 font-semibold mb-2">Failed to load analytics</p>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => refetch(fromDate, toDate)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-600">No data available</p>
      </div>
    );
  }

  const dateWindow = {
    from: data.window.start,
    to: data.window.end || toDate
  };

  const isLoading = activeTab === 'overview' ? loading : performanceLoading;
  const currentError = activeTab === 'overview' ? error : performanceError;

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader
        dateWindow={dateWindow}
        onDateChange={handleDateChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="max-w-[1600px] mx-auto px-3 md:px-8 py-4 space-y-4 md:space-y-5 pb-16 md:pb-5">
        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            <MetricsOverview
              prescriptions={data.prescriptions}
              tasks={data.tasks}
              uploaders={data.uploaders}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2">
                <TasksBreakdown tasks={data.tasks} />
              </div>
              <div>
                <PrescriptionsCard prescriptions={data.prescriptions} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ObstetricsOverview
                obstetrics={data.obstetrics}
                obstetricsRisk={data.obstetrics_risk}
              />
              <UploadersTable uploaders={data.uploaders} />
            </div>

            <div>
              <HighRiskPatients highRisk={data.high_risk} />
            </div>

            <div>
              <ClinicalRiskOverview tasksRisk={data.tasks_clinical_risk} />
            </div>
          </>
        )}

        {activeTab === 'performance' && (
          <>
            {performanceLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-slate-600">Loading performance data...</p>
                </div>
              </div>
            )}

            {performanceError && !performanceLoading && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="text-red-600 mb-4">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-slate-900 font-semibold mb-2">Failed to load performance data</p>
                  <p className="text-slate-600 mb-4">{performanceError}</p>
                  <button
                    onClick={() => refetchPerformance(fromDate, toDate)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}

            {performanceData && !performanceLoading && !performanceError && (
              <CallingPerformance data={performanceData.data} />
            )}

            {!performanceData && !performanceLoading && !performanceError && (
              <div className="flex items-center justify-center py-20">
                <p className="text-slate-600">No performance data available</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
