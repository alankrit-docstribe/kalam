'use client'

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Baby, AlertTriangle } from "lucide-react";

interface ObstetricsOverviewProps {
  obstetrics: Array<{
    stage: string;
    patient_count: number;
    total_tasks: number;
    open_tasks: number;
    total_revenue: number;
    open_revenue: number;
  }>;
  obstetricsRisk?: {
    by_risk_category: Array<{
      risk_category: string;
      patient_count: number;
      total_tasks: number;
      open_tasks: number;
      red_flag_patients: number;
      care_gap_patients: number;
    }>;
    by_trimester_and_risk?: Array<{
      trimester: string;
      risk_category: string;
      patient_count: number;
      total_tasks: number;
      open_tasks: number;
      red_flag_patients: number;
      care_gap_patients: number;
    }>;
  };
}

export function ObstetricsOverview({ obstetrics, obstetricsRisk }: ObstetricsOverviewProps) {
  const formatStageName = (stage: string) => {
    const stageMap: Record<string, string> = {
      'antenatal_T1': 'Antenatal T1',
      'antenatal_T2': 'Antenatal T2',
      'antenatal_T3': 'Antenatal T3',
      'postnatal': 'Postnatal',
      'post_abortion': 'Post Abortion',
      'unknown_or_missing': 'Unknown/Missing',
      'not_pregnant_or_unclear': 'Not Pregnant/Unclear'
    };
    return stageMap[stage] || stage;
  };

  const getStageColor = (stage: string) => {
    if (stage.includes('T1')) return 'bg-blue-100 text-blue-700 border-blue-200';
    if (stage.includes('T2')) return 'bg-purple-100 text-purple-700 border-purple-200';
    if (stage.includes('T3')) return 'bg-pink-100 text-pink-700 border-pink-200';
    if (stage.includes('post')) return 'bg-green-100 text-green-700 border-green-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-300';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const totalPatients = obstetrics.reduce((sum, item) => sum + item.patient_count, 0);
  const totalOpenTasks = obstetrics.reduce((sum, item) => sum + item.open_tasks, 0);
  const sortedObstetrics = [...obstetrics].sort((a, b) => b.patient_count - a.patient_count);

  return (
    <Card className="p-4">
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-1">
          <Baby className="h-4 w-4 text-pink-600" />
          <h2 className="text-base font-semibold text-slate-900">Obstetrics Overview</h2>
        </div>
        <p className="text-slate-600 text-xs">Patient distribution by pregnancy stage</p>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2 bg-pink-50 rounded-lg">
          <p className="text-xs text-slate-600">Total Patients</p>
          <p className="text-lg font-semibold text-slate-900 mt-0.5">{totalPatients}</p>
        </div>
        <div className="p-2 bg-purple-50 rounded-lg">
          <p className="text-xs text-slate-600">Open Tasks</p>
          <p className="text-lg font-semibold text-slate-900 mt-0.5">{totalOpenTasks}</p>
        </div>
      </div>

      {/* Risk Categories */}
      {obstetricsRisk && obstetricsRisk.by_risk_category && (
        <div className="mb-4">
          <div className="p-3 bg-slate-50 rounded-lg mb-3">
            <p className="text-xs text-slate-600 mb-2">Overall Risk Distribution</p>
            <div className="grid grid-cols-3 gap-2">
              {obstetricsRisk.by_risk_category
                .sort((a, b) => {
                  const order: Record<string, number> = { high: 0, medium: 1, low: 2 };
                  return (order[a.risk_category] || 99) - (order[b.risk_category] || 99);
                })
                .map((risk, idx) => (
                  <div key={idx} className="text-center">
                    <Badge variant="outline" className={getRiskColor(risk.risk_category) + " mb-1.5 text-xs"}>
                      {risk.risk_category.charAt(0).toUpperCase() + risk.risk_category.slice(1)}
                    </Badge>
                    <p className="text-sm font-semibold text-slate-900">{risk.patient_count}</p>
                    {risk.care_gap_patients > 0 && (
                      <p className="text-xs text-amber-600 mt-0.5 flex items-center justify-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        {risk.care_gap_patients} gaps
                      </p>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Trimester Risk Breakdown */}
          {obstetricsRisk.by_trimester_and_risk && (
            <div className="p-3 bg-gradient-to-br from-red-50 to-orange-50 rounded-lg border border-red-200">
              <p className="text-xs text-slate-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                High & Medium Risk by Trimester
              </p>
              <div className="space-y-1.5">
                {obstetricsRisk.by_trimester_and_risk
                  .filter(item => item.risk_category === 'high' || item.risk_category === 'medium')
                  .sort((a, b) => {
                    const riskOrder: Record<string, number> = { high: 0, medium: 1 };
                    const trimesterOrder: Record<string, number> = { T1: 0, T2: 1, T3: 2, unknown: 3, not_pregnant: 4 };
                    const riskDiff = (riskOrder[a.risk_category] || 99) - (riskOrder[b.risk_category] || 99);
                    if (riskDiff !== 0) return riskDiff;
                    return (trimesterOrder[a.trimester] || 99) - (trimesterOrder[b.trimester] || 99);
                  })
                  .map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white rounded px-2 py-1.5 border border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">
                          {item.trimester === 'not_pregnant' ? 'Not Pregnant' :
                           item.trimester === 'unknown' ? 'Unknown' :
                           `Trimester ${item.trimester}`}
                        </Badge>
                        <Badge variant="outline" className={getRiskColor(item.risk_category) + " text-xs"}>
                          {item.risk_category.charAt(0).toUpperCase() + item.risk_category.slice(1)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-900">{item.patient_count} patients</span>
                        {item.care_gap_patients > 0 && (
                          <span className="text-xs text-amber-700 flex items-center gap-0.5">
                            <AlertTriangle className="h-3 w-3" />
                            {item.care_gap_patients}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-3">
        <div className="overflow-x-auto">
          <table className="w-full text-xs md:text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-1.5 pr-2 text-left font-semibold text-slate-700">Stage</th>
                <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Patients</th>
                <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Total tasks</th>
                <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Open tasks</th>
                <th className="py-1.5 pl-2 text-right font-semibold text-slate-700">Total revenue</th>
                <th className="py-1.5 pl-2 text-right font-semibold text-slate-700">Open revenue</th>
              </tr>
            </thead>
            <tbody>
              {sortedObstetrics.map((item, index) => (
                <tr key={index} className="border-b border-slate-100 last:border-0">
                  <td className="py-1.5 pr-2 align-middle">
                    <Badge variant="outline" className={getStageColor(item.stage) + " text-[11px]"}>
                      {formatStageName(item.stage)}
                    </Badge>
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-900 font-semibold">
                    {item.patient_count}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-900">
                    {item.total_tasks}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-900">
                    {item.open_tasks}
                  </td>
                  <td className="py-1.5 px-2 text-right text-slate-900">
                    {item.total_revenue}
                  </td>
                  <td className="py-1.5 pl-2 text-right text-slate-900">
                    {item.open_revenue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
}
