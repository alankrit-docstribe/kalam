'use client'

import { Fragment, ReactNode, ChangeEvent, useState } from "react";
import { DashboardHeader } from "@/components/analytics/DashboardHeader";
import { CallingPerformance } from "@/components/analytics/CallingPerformance";
import { CallPerformanceTab } from "@/components/analytics/CallPerformanceTab";
import { useAnalytics } from "@/lib/hooks/useAnalytics";
import { useCallingPerformance } from "@/lib/hooks/useCallingPerformance";
import { PrescriptionUploadsTab } from "@/components/analytics/PrescriptionUploadsTab";

interface LabelCountPercentage {
  label: string;
  count: number;
  percentage: number;
}

type SectionCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
  accentClass?: string;
};

const SectionCard = ({
  title,
  description,
  children,
  accentClass = "bg-white",
}: SectionCardProps) => (
  <div
    className={`rounded-xl border border-slate-200 p-4 shadow-sm ${accentClass}`}
  >
    <div className="mb-3">
      <p className="text-base font-semibold text-slate-900">{title}</p>
      {description && (
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      )}
    </div>
    {children}
  </div>
);

const formatPercentage = (value?: number | null) => {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const formatted =
    Math.abs(value % 1) < 0.01 ? value.toFixed(0) : value.toFixed(2);
  return `${formatted.replace(/\.00$/, "")}%`;
};

const SimpleMetric = ({
  label,
  value,
  hint,
  accent = "from-slate-50 to-white border-slate-200",
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
}) => (
  <div
    className={`rounded-xl border p-3 shadow-sm bg-gradient-to-br ${accent}`}
  >
    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
      {label}
    </p>
    <p className="text-xl font-semibold text-slate-900 mt-0.5">{value}</p>
    {hint && <p className="text-[10px] text-slate-600 mt-0.5">{hint}</p>}
  </div>
);

type TableRow = {
  id?: string;
  label: string;
  value: string | number;
  helper?: string;
};

const DataTable = ({
  rows,
  valueHeader = "Count",
  onRowToggle,
  expandedRowId,
  renderExpanded,
}: {
  rows: TableRow[];
  valueHeader?: string;
  onRowToggle?: (row: TableRow) => void;
  expandedRowId?: string;
  renderExpanded?: (row: TableRow) => ReactNode;
}) => {
  const expandable = !!onRowToggle && rows.some((row) => row.id);

  const handleMobileChange = (event: ChangeEvent<HTMLSelectElement>) => {
    if (!onRowToggle) return;
    const value = event.target.value;
    if (value === "__none") {
      if (expandedRowId) {
        const current = rows.find((row) => row.id === expandedRowId);
        if (current) {
          onRowToggle(current);
        }
      }
      return;
    }
    const targetRow = rows.find((row) => row.id === value);
    if (targetRow) {
      onRowToggle(targetRow);
    }
  };

  return (
    <div className="rounded-lg border border-slate-100 bg-white">
      {expandable && (
        <div className="md:hidden px-3 py-2 border-b border-slate-100">
          <label className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Tap to expand
          </label>
          <select
            className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-sm text-slate-700"
            value={expandedRowId && rows.some((r) => r.id === expandedRowId) ? expandedRowId : "__none"}
            onChange={handleMobileChange}
          >
            <option value="__none">Select row</option>
            {rows
              .filter((row) => row.id)
              .map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label}
                </option>
              ))}
          </select>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr className="text-[11px] uppercase tracking-wide">
              <th className="text-left px-3 py-2 font-semibold">Metric</th>
              <th className="text-right px-3 py-2 font-semibold">
                {valueHeader}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const isExpanded = row.id && row.id === expandedRowId;
              return (
                <Fragment key={row.id || `${row.label}-${index}`}>
                  <tr
                    className={`border-t border-slate-100 last:border-b-0 transition ${
                      expandable ? "cursor-pointer hover:bg-slate-50" : ""
                    } ${isExpanded ? "bg-blue-50/70" : ""}`}
                    onClick={() => onRowToggle?.(row)}
                  >
                    <td className="px-3 py-2">
                      <p className="text-slate-800">{row.label}</p>
                      {row.helper && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          {row.helper}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-900 font-semibold">
                      {row.value}
                    </td>
                  </tr>
                  {isExpanded && renderExpanded && (
                    <tr className="border-t border-slate-100 bg-slate-50/70">
                      <td colSpan={2} className="px-3 py-3">
                        {renderExpanded(row)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StoryBlock = ({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: ReactNode;
}) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
    <div className="mb-2">
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      {caption && (
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
          {caption}
        </p>
      )}
    </div>
    {children}
  </div>
);

const formatKeyLabel = (key: string) =>
  key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const recordToRows = (
  record?: Record<string, number>,
  labelOverride?: Record<string, string>
): TableRow[] => {
  if (!record) return [];
  return Object.entries(record).map(([key, value]) => ({
    label: labelOverride?.[key] || formatKeyLabel(key),
    value: value.toLocaleString(),
  }));
};

const UploadersMiniTable = (
  list: { name: string; uploads: number }[],
  prefix: string
) => {
  const sorted = [...list].sort((a, b) => b.uploads - a.uploads);
  const total = sorted.reduce((sum, person) => sum + person.uploads, 0);
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-100 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
          <tr>
            <th className="text-left px-3 py-2 font-medium">Rank</th>
            <th className="text-left px-3 py-2 font-medium">Name</th>
            <th className="text-right px-3 py-2 font-medium">Uploads</th>
            <th className="text-right px-3 py-2 font-medium">Share</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((person, index) => (
            <tr
              key={`${prefix}-${person.name}-${index}`}
              className="border-t border-slate-100"
            >
              <td className="px-3 py-2 text-slate-600">#{index + 1}</td>
              <td className="px-3 py-2 text-slate-800">{person.name}</td>
              <td className="px-3 py-2 text-right font-semibold text-slate-900">
                {person.uploads}
              </td>
              <td className="px-3 py-2 text-right text-slate-600">
                {total ? formatPercentage((person.uploads / total) * 100) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-500 border-t border-slate-100">
        <span>Total uploads</span>
        <span className="font-semibold text-slate-900">{total}</span>
      </div>
    </div>
  );
};

// Helper function to get date in YYYY-MM-DD format
function getFormattedDate(daysAgo: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split("T")[0];
}

export default function AnalyticsPage() {
  const [fromDate, setFromDate] = useState(getFormattedDate(7));
  const [toDate, setToDate] = useState(getFormattedDate(0));
  const [activeTab, setActiveTab] = useState<"overview" | "performance">(
    "performance"
  );
  const [detailTab, setDetailTab] = useState<"paediatric" | "gynae">(
    "paediatric"
  );
  type StageTab = "T1" | "T2" | "T3" | "others";
  const [obStageTab, setObStageTab] = useState<StageTab>("T3");
  const [pedDrilldownRow, setPedDrilldownRow] = useState<string | null>(null);
  const [gynDrilldownRow, setGynDrilldownRow] = useState<string | null>(null);

  const { data, loading, error, refetch } = useAnalytics(fromDate, toDate);
  const {
    data: performanceData,
    loading: performanceLoading,
    error: performanceError,
    refetch: refetchPerformance,
  } = useCallingPerformance(fromDate, toDate);

  const handleDateChange = (from: string, to: string) => {
    const newFromDate = from === "" ? getFormattedDate(7) : from;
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
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-slate-900 font-semibold mb-2">
            Failed to load analytics
          </p>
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
    to: data.window.end || toDate,
  };

  const summaryItems = [
    {
      label: "Total prescriptions",
      value: data.total_prescriptions.toLocaleString(),
      hint: "Across the selected window",
      accent: "from-slate-50 to-white border-slate-200",
    },
    {
      label: "Paediatric prescriptions",
      value: data.pediatric_prescriptions.toLocaleString(),
      hint: `${formatPercentage(data.pediatric.total.percentage)} of total`,
      accent: "from-sky-50 to-white border-sky-200",
    },
    {
      label: "Obs + Gynae prescriptions",
      value: data.gynae_prescriptions.toLocaleString(),
      hint: `${formatPercentage(data.obs_gynae.total.percentage)} of total`,
      accent: "from-rose-50 to-white border-rose-200",
    },
    {
      label: "Fertility cases",
      value: data.fertility.count.toLocaleString(),
      hint: `${formatPercentage(data.fertility.percentage_of_gynae)} of gynae`,
      accent: "from-emerald-50 to-white border-emerald-200",
    },
    {
      label: "IP advised",
      value: `${data.pediatric.ip.count}/${data.gynae.ip.count}`,
      hint: `Peds ${formatPercentage(data.pediatric.ip.percentage)} | Gyn ${formatPercentage(
        data.gynae.ip.percentage
      )}`,
      accent: "from-indigo-50 to-white border-indigo-200",
    },
  ];

  const pediatricRows: TableRow[] = [
    data.pediatric.total,
    data.pediatric.op,
    data.pediatric.ip,
    data.pediatric.speciality_congo,
  ].map((metric) => ({
    label: metric.label,
    value: metric.count.toLocaleString(),
    helper: formatPercentage(metric.percentage),
  }));

  const gynaeKeyMetricRows: TableRow[] = [
    data.gynae.total,
    data.gynae.op.total,
    data.gynae.op.multiple_chronic,
    data.gynae.ip,
  ].map((metric) => ({
    label: metric.label,
    value: metric.count.toLocaleString(),
    helper: formatPercentage(metric.percentage),
  }));

  const gynaeOpRows: TableRow[] = Object.values(data.gynae.op.op_breakdown).map(
    (item) => ({
      label: item.label,
      value: item.count.toLocaleString(),
      helper: formatPercentage(item.percentage),
    })
  );

  const gynaeRiskRows: TableRow[] = data.gynae.op.risk_categories.map(
    (category) => ({
      label: category.category,
      value: category.count.toLocaleString(),
      helper: formatPercentage(category.percentage),
    })
  );

  const ensureMetric = (
    metric: LabelCountPercentage | undefined,
    fallbackLabel: string
  ): LabelCountPercentage => {
    if (metric) return metric;
    return { label: fallbackLabel, count: 0, percentage: 0 };
  };

  const pediatricRadiology = ensureMetric(
    data.pediatric.op_breakdown["Radiology"],
    "Radiology"
  );
  const pediatricLab = ensureMetric(
    data.pediatric.op_breakdown["Lab"],
    "Lab"
  );
  const gynaeRadiology = ensureMetric(
    data.gynae.op.op_breakdown["Radiology"],
    "Radiology"
  );
  const gynaeLab = ensureMetric(data.gynae.op.op_breakdown["Lab"], "Lab");

  const pediatricIp = ensureMetric(data.pediatric.ip, "Paediatric IP");
  const gynaeIp = ensureMetric(data.gynae.ip, "Gynae IP");

  const infertilityRows: TableRow[] = [
    {
      label: "Infertility cases",
      value: data.fertility.count.toLocaleString(),
      helper: `${formatPercentage(
        data.fertility.percentage_of_gynae
      )} of Gynae throughput`,
    },
    {
      label: "Total gynae workload",
      value: data.gynae.total.count.toLocaleString(),
      helper: formatPercentage(data.gynae.total.percentage),
    },
    {
      label: "High-risk OP share",
      value:
        data.gynae.op.risk_categories.find(
          (cat) =>
            cat.category.toLowerCase() === "high" ||
            cat.category.toLowerCase() === "critical"
        )?.count?.toLocaleString() ?? "0",
      helper:
        data.gynae.op.risk_categories.find(
          (cat) =>
            cat.category.toLowerCase() === "high" ||
            cat.category.toLowerCase() === "critical"
        )
          ? formatPercentage(
              data.gynae.op.risk_categories.find(
                (cat) =>
                  cat.category.toLowerCase() === "high" ||
                  cat.category.toLowerCase() === "critical"
              )!.percentage
            )
          : "—",
    },
  ];

  const radiologyRows: TableRow[] = [
    {
      label: pediatricRadiology.label,
      value: pediatricRadiology.count.toLocaleString(),
      helper: formatPercentage(pediatricRadiology.percentage),
    },
    {
      label: gynaeRadiology.label,
      value: gynaeRadiology.count.toLocaleString(),
      helper: formatPercentage(gynaeRadiology.percentage),
    },
    {
      label: "Combined radiology volume",
      value: (
        pediatricRadiology.count + gynaeRadiology.count
      ).toLocaleString(),
      helper: "Across paediatric + gynae OP",
    },
  ];

  const inpatientRows: TableRow[] = [
    {
      label: pediatricIp.label,
      value: pediatricIp.count.toLocaleString(),
      helper: formatPercentage(pediatricIp.percentage),
    },
    {
      label: gynaeIp.label,
      value: gynaeIp.count.toLocaleString(),
      helper: formatPercentage(gynaeIp.percentage),
    },
    {
      label: "Paediatric OP benchmark",
      value: data.pediatric.op.count.toLocaleString(),
      helper: "Useful for IP/OP ratio",
    },
  ];

  const pediatricOpStatusRows = recordToRows(data.pediatric.op_statuses);
  const pediatricIpStatusRows = recordToRows(data.pediatric.ip_statuses);
  const gynaeOpStatusRows = recordToRows(data.gynae.op.op_statuses);
  const gynaeIpStatusRows = recordToRows(data.gynae.ip_statuses);
  const obstetricStatusRows = recordToRows(data.obstetrics.statuses);
  const stageStatusSource = data.obstetrics.stage_statuses || {};
  const stageOthersList = Object.values(data.obstetrics.other_stages);
  const othersCount = stageOthersList.reduce((sum, item) => sum + item.count, 0);
  const othersPercent = stageOthersList.reduce(
    (sum, item) => sum + item.percentage,
    0
  );

  const stageTabOptions: Array<{
    id: StageTab;
    label: string;
    metric: LabelCountPercentage;
  }> = [
    {
      id: "T3",
      label: "Trimester 3",
      metric: ensureMetric(data.obstetrics.trimester["T3"], "T3"),
    },
    {
      id: "T2",
      label: "Trimester 2",
      metric: ensureMetric(data.obstetrics.trimester["T2"], "T2"),
    },
    {
      id: "T1",
      label: "Trimester 1",
      metric: ensureMetric(data.obstetrics.trimester["T1"], "T1"),
    },
    {
      id: "others",
      label: "Other stages",
      metric: {
        label: "Others",
        count: othersCount,
        percentage: parseFloat(othersPercent.toFixed(2)),
      },
    },
  ];

  const stageSummaryRows = stageTabOptions.map((option) => ({
    id: option.id,
    label: option.label,
    value: option.metric.count.toLocaleString(),
    helper: formatPercentage(option.metric.percentage),
  }));

  const stageOptionMap = stageTabOptions.reduce(
    (acc, option) => {
      acc[option.id] = option;
      return acc;
    },
    {} as Record<StageTab, typeof stageTabOptions[number]>
  );

  const aggregateStatusRows = (keys: string[]) => {
    if (!keys.length) return [];
    const totals: Record<string, number> = {};
    keys.forEach((key) => {
      const statuses = stageStatusSource[key];
      if (!statuses) return;
      Object.entries(statuses).forEach(([status, count]) => {
        totals[status] = (totals[status] || 0) + count;
      });
    });
    return recordToRows(totals);
  };

  const otherStageKeys = Object.keys(stageStatusSource).filter(
    (key) => !key.startsWith("antenatal_")
  );

  const stageStatusRowsMap: Record<StageTab, TableRow[]> = {
    T1: aggregateStatusRows(["antenatal_T1"]),
    T2: aggregateStatusRows(["antenatal_T2"]),
    T3: aggregateStatusRows(["antenatal_T3"]),
    others: aggregateStatusRows(otherStageKeys),
  };

  const stageVolumeRows: Record<StageTab, TableRow[]> = {
    T1: [
      {
        label: "Patients",
        value: stageOptionMap.T1.metric.count.toLocaleString(),
        helper: formatPercentage(stageOptionMap.T1.metric.percentage),
      },
    ],
    T2: [
      {
        label: "Patients",
        value: stageOptionMap.T2.metric.count.toLocaleString(),
        helper: formatPercentage(stageOptionMap.T2.metric.percentage),
      },
    ],
    T3: [
      {
        label: "Patients",
        value: stageOptionMap.T3.metric.count.toLocaleString(),
        helper: formatPercentage(stageOptionMap.T3.metric.percentage),
      },
    ],
    others: stageOthersList.map((stage) => ({
      label: stage.label,
      value: stage.count.toLocaleString(),
      helper: formatPercentage(stage.percentage),
    })),
  };

  const stageDetailNotes: Partial<Record<StageTab, string>> = {
    others:
      "Includes post abortion, postpartum, unknown/missing, and not pregnant cohorts.",
  };

  const sumRecord = (record?: Record<string, number>) =>
    record ? Object.values(record).reduce((sum, value) => sum + value, 0) : 0;

  const pediatricIpTotal = sumRecord(data.pediatric.ip_statuses);
  const pediatricOpSummaryRows: TableRow[] = [
    {
      id: "ped_op",
      label: "Paediatric OP volume",
      value: data.pediatric.op.count.toLocaleString(),
      helper: `${formatPercentage(
        data.pediatric.op.percentage
      )} of paediatric load`,
    },
  ];
  const pediatricIpSummaryRows: TableRow[] = [
    {
      id: "ped_ip",
      label: "Paediatric IP (advised)",
      value: pediatricIpTotal.toLocaleString(),
      helper: formatPercentage(data.pediatric.ip.percentage),
    },
  ];
  const pediatricRadiologySummaryRows: TableRow[] = [
    {
      id: "ped_rad",
      label: "Paediatric radiology scenes",
      value: pediatricRadiology.count.toLocaleString(),
      helper: `${formatPercentage(pediatricRadiology.percentage)} of OP load`,
    },
  ];

  const gynaeIpTotal = sumRecord(data.gynae.ip_statuses);
  const gynaeOpSummaryRows: TableRow[] = [
    {
      id: "gyn_op",
      label: "Gynae OP volume",
      value: data.gynae.op.total.count.toLocaleString(),
      helper: `${formatPercentage(data.gynae.op.total.percentage)} of OP load`,
    },
  ];
  const gynaeIpSummaryRows: TableRow[] = [
    {
      id: "gyn_ip",
      label: "Gynae IP (advised)",
      value: gynaeIpTotal.toLocaleString(),
      helper: formatPercentage(data.gynae.ip.percentage),
    },
  ];
  const obstetricsSummaryRows: TableRow[] = [
    {
      id: "obstetrics",
      label: "Obstetrics cohort",
      value: data.obstetrics.total.count.toLocaleString(),
      helper: `${formatPercentage(
        data.obs_gynae.obstetrics.percentage
      )} of obs+gynae`,
    },
  ];
  const gynaeRadiologySummaryRows: TableRow[] = [
    {
      id: "gyn_rad",
      label: "Gynae radiology scenes",
      value: gynaeRadiology.count.toLocaleString(),
      helper: `${formatPercentage(gynaeRadiology.percentage)} of OP load`,
    },
  ];
  const handleStageRowClick = (row: TableRow) => {
    if (!row.id) return;
    const stageId = row.id as StageTab;
    if (stageOptionMap[stageId]) {
      setObStageTab((prev) => (prev === stageId ? prev : stageId));
    }
  };

  const handlePedRowToggle = (row: TableRow) => {
    const id = row.id;
    if (!id) return;
    setPedDrilldownRow((prev) => (prev === id ? null : id));
  };

  const handleGynRowToggle = (row: TableRow) => {
    const id = row.id;
    if (!id) return;
    setGynDrilldownRow((prev) => (prev === id ? null : id));
  };

  const pediatricOpUtilRows: TableRow[] = [
    {
      label: "Radiology orders",
      value: pediatricRadiology.count.toLocaleString(),
      helper: formatPercentage(pediatricRadiology.percentage),
    },
    {
      label: "Lab orders",
      value: pediatricLab.count.toLocaleString(),
      helper: formatPercentage(pediatricLab.percentage),
    },
    {
      label: "Referral (booking)",
      value: (data.pediatric.op_statuses?.booking || 0).toLocaleString(),
      helper: "Bookings raised for referrals",
    },
  ];

  const gynaeOpUtilRows: TableRow[] = [
    {
      label: "Radiology orders",
      value: gynaeRadiology.count.toLocaleString(),
      helper: formatPercentage(gynaeRadiology.percentage),
    },
    {
      label: "Lab orders",
      value: gynaeLab.count.toLocaleString(),
      helper: formatPercentage(gynaeLab.percentage),
    },
    {
      label: "Referral (booking+visited)",
      value: (
        (data.gynae.op.op_statuses?.booking || 0) +
        (data.gynae.op.op_statuses?.visited || 0)
      ).toLocaleString(),
      helper: "Patients booked or already visited",
    },
  ];

  const renderPedStatusDetails = (row: TableRow) => {
    if (row.id === "ped_op" || row.id === "ped_rad") {
      return (
        <div className="space-y-3">
          <DataTable
            rows={pediatricOpUtilRows}
            valueHeader="Orders / referral"
          />
          <DataTable rows={pediatricOpStatusRows} valueHeader="OP statuses" />
        </div>
      );
    }
    if (row.id === "ped_ip") {
      return <DataTable rows={pediatricIpStatusRows} valueHeader="IP statuses" />;
    }
    return null;
  };

  const renderGynStatusDetails = (row: TableRow) => {
    if (row.id === "gyn_op" || row.id === "gyn_rad") {
      return (
        <div className="space-y-3">
          <DataTable
            rows={gynaeOpUtilRows}
            valueHeader="Orders / referral"
          />
          <DataTable rows={gynaeOpStatusRows} valueHeader="OP statuses" />
        </div>
      );
    }
    if (row.id === "gyn_ip") {
      return <DataTable rows={gynaeIpStatusRows} valueHeader="IP statuses" />;
    }
    if (row.id === "obstetrics") {
      return (
        <DataTable rows={obstetricStatusRows} valueHeader="Obstetric statuses" />
      );
    }
    return null;
  };

  const renderStageRowDetails = (row: TableRow) => {
    if (!row.id) return null;
    const stageId = row.id as StageTab;
    const volumeRows = stageVolumeRows[stageId];
    const statusRows = stageStatusRowsMap[stageId];
    const admissionNote =
      stageId === "T3"
        ? `Admissions this window: ${data.obstetrics.admissions.count.toLocaleString()} (${formatPercentage(
            data.obstetrics.admissions.percentage
          )}).`
        : stageDetailNotes[stageId];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DataTable rows={volumeRows} valueHeader="Patients" />
          {statusRows.length > 0 && (
            <DataTable rows={statusRows} valueHeader="Status counts" />
          )}
        </div>
        {admissionNote && (
          <p className="text-xs text-slate-500">{admissionNote}</p>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardHeader
        dateWindow={dateWindow}
        onDateChange={handleDateChange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="max-w-[1600px] mx-auto px-3 md:px-8 py-4 space-y-5 pb-16 md:pb-6">
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2">
              {summaryItems.map((item) => (
                <SimpleMetric
                  key={item.label}
                  label={item.label}
                  value={item.value}
                  hint={item.hint}
                  accent={item.accent}
                />
              ))}
            </div>

            <PrescriptionUploadsTab startDate={fromDate} endDate={toDate} />

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Workflow view
              </p>
              <div className="flex gap-2">
                {(["paediatric", "gynae"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setDetailTab(tab)}
                    className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                      detailTab === tab
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {tab === "paediatric" ? "Paediatric" : "Obs + Gynae"}
                  </button>
                ))}
              </div>
            </div>

            {detailTab === "paediatric" && (
              <SectionCard
                title="Paediatric workflow"
                description="IP advisories first, then OP specifics with drill-down actions."
              >
                <div className="space-y-4">
                  <StoryBlock
                    title="IP advisories"
                    caption="Tiny share kept under watch—tap to view current status mix."
                  >
                    <DataTable
                      rows={pediatricIpSummaryRows}
                      valueHeader="Encounters"
                      onRowToggle={handlePedRowToggle}
                      expandedRowId={
                        pedDrilldownRow === "ped_ip" ? "ped_ip" : undefined
                      }
                      renderExpanded={renderPedStatusDetails}
                    />
                  </StoryBlock>

                  <StoryBlock
                    title="OP footprint"
                    caption="Scale plus drill-down into radiology, lab, referral and statuses."
                  >
                    <div className="space-y-3">
                      <DataTable rows={pediatricRows} valueHeader="Encounters" />
                      <DataTable
                        rows={pediatricOpSummaryRows}
                        valueHeader="OP encounters"
                        onRowToggle={handlePedRowToggle}
                        expandedRowId={
                          pedDrilldownRow === "ped_op" ? "ped_op" : undefined
                        }
                        renderExpanded={renderPedStatusDetails}
                      />
                    </div>
                  </StoryBlock>

                  <StoryBlock
                    title="Radiology scenes"
                    caption="Track how imaging requests are flowing through OP."
                  >
                    <DataTable
                      rows={pediatricRadiologySummaryRows}
                      valueHeader="Orders"
                      onRowToggle={handlePedRowToggle}
                      expandedRowId={
                        pedDrilldownRow === "ped_rad" ? "ped_rad" : undefined
                      }
                      renderExpanded={renderPedStatusDetails}
                    />
                  </StoryBlock>

                  <StoryBlock
                    title="Uploader performance"
                    caption="Anchor the story by recognizing the paediatric uploaders behind the numbers."
                  >
                    {UploadersMiniTable(data.uploaders.pediatric, "ped")}
                  </StoryBlock>
                </div>
              </SectionCard>
            )}

            {detailTab === "gynae" && (
              <>
                <SectionCard
                  title="Obstetrics journey"
                  description="Trimester focus, admissions, and stage statuses in a single glance."
                  accentClass="bg-gradient-to-br from-rose-50 to-white"
                >
                  <div className="space-y-4">
                    <StoryBlock
                      title="Stage drill-down"
                      caption="Tap any row to see volumes, statuses, and admissions notes inline."
                    >
                      <DataTable
                        rows={stageSummaryRows}
                        valueHeader="Patients"
                        onRowToggle={handleStageRowClick}
                        expandedRowId={obStageTab}
                        renderExpanded={renderStageRowDetails}
                      />
                    </StoryBlock>

                    {obstetricStatusRows.length > 0 && (
                      <StoryBlock
                        title="Obstetric cohort summary"
                        caption="Tap to surface the detailed status mix."
                      >
                        <DataTable
                          rows={obstetricsSummaryRows}
                          valueHeader="Patients"
                          onRowToggle={handleGynRowToggle}
                          expandedRowId={
                            gynDrilldownRow === "obstetrics"
                              ? "obstetrics"
                              : undefined
                          }
                          renderExpanded={renderGynStatusDetails}
                        />
                      </StoryBlock>
                    )}
                  </div>
                </SectionCard>

                <SectionCard
                  title="Gynae journey"
                  description="IPD before OPD to mimic care escalation."
                  accentClass="bg-gradient-to-br from-indigo-50 via-white to-white"
                >
                  <div className="space-y-4">
                    <StoryBlock
                      title="Inpatient advisories"
                      caption="Start with the bed story—IP cases are scarce and deliberate."
                    >
                      <DataTable
                        rows={gynaeIpSummaryRows}
                        valueHeader="Encounters"
                        onRowToggle={handleGynRowToggle}
                        expandedRowId={
                          gynDrilldownRow === "gyn_ip" ? "gyn_ip" : undefined
                        }
                        renderExpanded={renderGynStatusDetails}
                      />
                    </StoryBlock>

                    <StoryBlock
                      title="Outpatient footprint"
                      caption="Scale, risk tiers, infertility funnel, and detailed drill-down."
                    >
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <DataTable
                            rows={gynaeKeyMetricRows}
                            valueHeader="Encounters"
                          />
                          <DataTable rows={gynaeOpRows} valueHeader="Orders" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <DataTable rows={gynaeRiskRows} valueHeader="Risk mix" />
                          <DataTable
                            rows={infertilityRows}
                            valueHeader="Infertility"
                          />
                        </div>
                        <DataTable
                          rows={gynaeOpSummaryRows}
                          valueHeader="OP encounters"
                          onRowToggle={handleGynRowToggle}
                          expandedRowId={
                            gynDrilldownRow === "gyn_op" ? "gyn_op" : undefined
                          }
                          renderExpanded={renderGynStatusDetails}
                        />
                      </div>
                    </StoryBlock>

                    <StoryBlock
                      title="Radiology scenes"
                      caption="Tap to inspect radiology throughput alongside statuses."
                    >
                      <DataTable
                        rows={gynaeRadiologySummaryRows}
                        valueHeader="Orders"
                        onRowToggle={handleGynRowToggle}
                        expandedRowId={
                          gynDrilldownRow === "gyn_rad" ? "gyn_rad" : undefined
                        }
                        renderExpanded={renderGynStatusDetails}
                      />
                    </StoryBlock>

                    <StoryBlock
                      title="Diagnostics & inpatient discipline"
                      caption="Highlight radiology demand (88 orders) alongside the tight IP footprint."
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DataTable rows={radiologyRows} valueHeader="Orders" />
                        <DataTable rows={inpatientRows} valueHeader="Encounters" />
                      </div>
                    </StoryBlock>

                    <StoryBlock
                      title="Uploader performance"
                      caption="Close the narrative with the gynae uploaders powering the workflow."
                    >
                      {UploadersMiniTable(data.uploaders.gynae, "gyn")}
                    </StoryBlock>
                  </div>
                </SectionCard>
              </>
            )}
          </>
        )}

        {activeTab === "performance" && (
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
                    <svg
                      className="w-12 h-12 mx-auto"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <p className="text-slate-900 font-semibold mb-2">
                    Failed to load performance data
                  </p>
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
              <CallingPerformance 
                data={performanceData.data} 
              />
            )}

            <div className="mt-6">
              <CallPerformanceTab startDate={fromDate} endDate={toDate} />
            </div>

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
