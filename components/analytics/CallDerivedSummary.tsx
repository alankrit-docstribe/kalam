'use client'

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  TrendingUp,
  Package,
  CreditCard,
  Target,
  Calendar,
  DollarSign,
  Shield,
  Clock
} from "lucide-react";
import { CallDerivedMetrics } from "@/lib/hooks/useCallingPerformance";

interface CallDerivedSummaryProps {
  data: CallDerivedMetrics;
}

export function CallDerivedSummary({ data }: CallDerivedSummaryProps) {
  // Calculate percentages and top items
  const totalChurnRisk = data.churn_risk.high + data.churn_risk.medium + data.churn_risk.low;
  const churnRiskPercentages = {
    high: totalChurnRisk > 0 ? ((data.churn_risk.high / totalChurnRisk) * 100).toFixed(1) : "0.0",
    medium: totalChurnRisk > 0 ? ((data.churn_risk.medium / totalChurnRisk) * 100).toFixed(1) : "0.0",
    low: totalChurnRisk > 0 ? ((data.churn_risk.low / totalChurnRisk) * 100).toFixed(1) : "0.0",
  };

  const topJourneyStages = Object.entries(data.journey_stage)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const topBlockers = Object.entries(data.blocker_code)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const topPackages = Object.entries(data.package_interest)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const topRevenueSegments = Object.entries(data.revenue_segment)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const formatLabel = (key: string) => {
    return key
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <div className="space-y-4">
      {/* Conversion & Priority Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-0.5">Total Patients</p>
              <p className="text-2xl font-bold text-slate-900">{data.conversion_metrics.total_patients}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-0.5">Conversion Rate</p>
              <p className="text-2xl font-bold text-green-600">{data.conversion_metrics.conversion_rate.toFixed(1)}%</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {data.conversion_metrics.conversion_flag_true} converted
              </p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-0.5">Follow-up Required</p>
              <p className="text-2xl font-bold text-amber-600">{data.conversion_metrics.follow_up_required}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                {data.conversion_metrics.total_patients > 0
                  ? ((data.conversion_metrics.follow_up_required / data.conversion_metrics.total_patients) * 100).toFixed(1)
                  : 0}% of total
              </p>
            </div>
            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-600 mb-0.5">High Priority</p>
              <p className="text-2xl font-bold text-red-600">{data.priority_distribution.high}</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Med: {data.priority_distribution.medium}, Low: {data.priority_distribution.low}
              </p>
            </div>
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Churn Risk & Payment Mode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Churn Risk Distribution</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                <span className="text-sm text-slate-700">High Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300 text-xs">
                  {churnRiskPercentages.high}%
                </Badge>
                <span className="text-sm font-semibold text-slate-900">{data.churn_risk.high}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
                <span className="text-sm text-slate-700">Medium Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-xs">
                  {churnRiskPercentages.medium}%
                </Badge>
                <span className="text-sm font-semibold text-slate-900">{data.churn_risk.medium}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span className="text-sm text-slate-700">Low Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs">
                  {churnRiskPercentages.low}%
                </Badge>
                <span className="text-sm font-semibold text-slate-900">{data.churn_risk.low}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Payment Mode & Booking Status</h3>
          </div>
          <div className="space-y-3">
            <div className="space-y-2 pb-3 border-b border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Insurance</span>
                <span className="text-sm font-semibold text-slate-900">{data.payment_mode.insurance}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Cash</span>
                <span className="text-sm font-semibold text-slate-900">{data.payment_mode.cash}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Unknown</span>
                <span className="text-sm font-semibold text-slate-900">{data.payment_mode.unknown}</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Scans Booked</span>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs">
                  {data.booking_status.has_scans_booked}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Delivery Booked</span>
                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300 text-xs">
                  {data.booking_status.has_delivery_booked}
                </Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Journey Stages & Commitment Level */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Top Journey Stages</h3>
          </div>
          <div className="space-y-2">
            {topJourneyStages.map(([stage, count]) => (
              <div key={stage} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-700">{formatLabel(stage)}</span>
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs">
                  {count}
                </Badge>
              </div>
            ))}
            {topJourneyStages.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-2">No data available</p>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-semibold text-slate-900">Commitment Level</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-700">Hard Date</span>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs">
                {data.commitment_level.hard_date}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-700">Soft Commitment</span>
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-xs">
                {data.commitment_level.soft_commitment}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-sm text-slate-700">Exploring</span>
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-xs">
                {data.commitment_level.exploring}
              </Badge>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-700">Undecided</span>
              <Badge variant="outline" className="bg-slate-50 text-slate-700 border-slate-300 text-xs">
                {data.commitment_level.undecided}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Blockers & Package Interest */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <h3 className="text-base font-semibold text-slate-900">Top Blockers</h3>
          </div>
          <div className="space-y-2">
            {topBlockers.map(([blocker, count]) => (
              <div key={blocker} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-700">{formatLabel(blocker)}</span>
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300 text-xs">
                  {count}
                </Badge>
              </div>
            ))}
            {topBlockers.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-2">No blockers</p>
            )}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Package className="h-4 w-4 text-purple-600" />
            <h3 className="text-base font-semibold text-slate-900">Package Interest</h3>
          </div>
          <div className="space-y-2">
            {topPackages.map(([pkg, count]) => (
              <div key={pkg} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-sm text-slate-700">{formatLabel(pkg)}</span>
                <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300 text-xs">
                  {count}
                </Badge>
              </div>
            ))}
            {topPackages.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-2">No package data</p>
            )}
          </div>
        </Card>
      </div>

      {/* Revenue Segments */}
      <Card className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <DollarSign className="h-4 w-4 text-green-600" />
          <h3 className="text-base font-semibold text-slate-900">Revenue Segments</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {topRevenueSegments.map(([segment, count]) => (
            <div key={segment} className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs text-slate-600 mb-1">{formatLabel(segment)}</p>
              <p className="text-xl font-bold text-green-700">{count}</p>
            </div>
          ))}
        </div>
        {topRevenueSegments.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-4">No revenue segment data</p>
        )}
      </Card>
    </div>
  );
}
