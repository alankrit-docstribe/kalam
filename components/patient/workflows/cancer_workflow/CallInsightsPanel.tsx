"use client"

import { Calendar, Target, AlertTriangle, Info } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CallDerivedAnalytics } from "@/lib/types/patient.types";

interface CallInsightsPanelProps {
  callInsights?: CallDerivedAnalytics;
}

const formatLabel = (value?: string | null) => {
  if (!value) return null;
  return value
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

export function CallInsightsPanel({ callInsights }: CallInsightsPanelProps) {
  if (!callInsights) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <Info className="w-10 h-10 mb-3 text-slate-300" />
        <p>No call insights available for this patient yet.</p>
      </div>
    );
  }

  const primaryChips = [
    { label: "Churn risk", value: formatLabel(callInsights.churn_risk) },
    { label: "Journey stage", value: formatLabel(callInsights.journey_stage) },
    { label: "Package interest", value: formatLabel(callInsights.package_interest) },
    { label: "Commitment level", value: formatLabel(callInsights.commitment_level) },
    {
      label: "Conversion intent",
      value:
        callInsights.conversion_flag == null
          ? null
          : callInsights.conversion_flag
          ? "Likely to convert"
          : "Needs nurturing",
    },
    {
      label: "Pregnancy",
      value:
        callInsights.is_pregnant == null
          ? null
          : callInsights.is_pregnant
          ? "Pregnant"
          : "Not pregnant",
    },
    {
      label: "Follow-up",
      value:
        callInsights.follow_up_required == null
          ? null
          : callInsights.follow_up_required
          ? "Follow-up required"
          : "No follow-up pending",
    },
    { label: "Payment mode", value: formatLabel(callInsights.payment_mode) },
    { label: "Blocker", value: formatLabel(callInsights.blocker_code) },
    { label: "Revenue segment", value: formatLabel(callInsights.revenue_segment) },
  ].filter(chip => chip.value);

  const priorityScore = callInsights.priority_score;
  const nextActionDate = callInsights.next_action_date
    ? new Date(callInsights.next_action_date)
    : null;

  return (
    <div className="p-3 md:p-6 space-y-4">
      {primaryChips.length > 0 && (
        <Card className="p-3 md:p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500 mb-2">Signal summary</p>
          <div className="flex flex-wrap gap-2">
            {primaryChips.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] text-slate-700"
              >
                <span className="text-slate-500">{chip.label}:</span>
                <span className="font-medium text-slate-900">{chip.value}</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(callInsights.next_action_type || nextActionDate) && (
          <Card className="p-4 h-full">
            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-900">
              <Calendar className="w-4 h-4 text-blue-600" />
              Next action
            </div>
            <div className="space-y-1 text-sm">
              {callInsights.next_action_type && (
                <div>
                  <p className="text-xs text-slate-500">Action</p>
                  <p className="font-medium text-slate-900">{formatLabel(callInsights.next_action_type)}</p>
                </div>
              )}
              {nextActionDate && (
                <div>
                  <p className="text-xs text-slate-500">Scheduled for</p>
                  <p className="font-medium text-slate-900">
                    {nextActionDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              )}
              {callInsights.next_action_window && (
                <div className="text-xs text-slate-500">
                  Window: {formatLabel(callInsights.next_action_window)}
                </div>
              )}
            </div>
          </Card>
        )}

        {(priorityScore != null ||
          callInsights.priority_score != null ||
          callInsights.has_scans_booked != null ||
          callInsights.has_delivery_booked != null) && (
          <Card className="p-4 h-full">
            <div className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-900">
              <Target className="w-4 h-4 text-purple-600" />
              Priority signals
            </div>
            <div className="space-y-2 text-sm">
              {priorityScore != null && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Priority score</span>
                  <span className="font-medium text-slate-900">{priorityScore}/100</span>
                </div>
              )}
              {callInsights.has_scans_booked != null && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Scans booked</span>
                  <span className="font-medium text-slate-900">
                    {callInsights.has_scans_booked ? "Yes" : "No"}
                  </span>
                </div>
              )}
              {callInsights.has_delivery_booked != null && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Delivery booked</span>
                  <span className="font-medium text-slate-900">
                    {callInsights.has_delivery_booked ? "Yes" : "No"}
                  </span>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      {(callInsights.blocker_code || callInsights.payment_mode) && (
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2 text-sm font-medium text-slate-900">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Conversation blockers
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {callInsights.blocker_code && (
              <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 text-xs">
                {formatLabel(callInsights.blocker_code)}
              </span>
            )}
            {callInsights.payment_mode && (
              <span className="rounded-full bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 text-xs">
                Payment: {formatLabel(callInsights.payment_mode)}
              </span>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
