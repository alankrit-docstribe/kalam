'use client'

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShieldAlert, ChevronDown, ChevronRight } from "lucide-react";

interface ClinicalRiskOverviewProps {
  tasksRisk: Array<{
    task_type_code: string;
    risk_category: string;
    total_tasks: number;
    open_tasks: number;
    top_risk_factors: Array<[string, number]>;
    top_badges: Array<[string, number]>;
    top_flags: Array<[string, number]>;
  }>;
}

export function ClinicalRiskOverview({ tasksRisk }: ClinicalRiskOverviewProps) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  const formatTaskName = (code: string) => {
    return code
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-300';
      case 'rising':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getRiskLabel = (risk: string) => {
    return risk.charAt(0).toUpperCase() + risk.slice(1);
  };

  // Filter to only show high risk tasks and sort by total tasks
  const highRiskTasks = tasksRisk
    .filter(item => item.risk_category === 'high')
    .sort((a, b) => b.total_tasks - a.total_tasks);

  const toggleTask = (key: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedTasks(newExpanded);
  };

  return (
    <Card className="p-4">
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-1">
          <ShieldAlert className="h-4 w-4 text-red-600" />
          <h2 className="text-base font-semibold text-slate-900">Clinical Risk Analysis</h2>
        </div>
        <p className="text-slate-600 text-xs">Task prioritization by risk factors and clinical indicators - Click to expand details</p>
      </div>

      <div className="space-y-2">
        {highRiskTasks.map((item, index) => {
          const taskKey = `${item.task_type_code}_${item.risk_category}_${index}`;
          const isExpanded = expandedTasks.has(taskKey);

          return (
            <div key={taskKey} className="border border-slate-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleTask(taskKey)}
                className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  {isExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-600" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                  )}
                  <span className="text-sm text-slate-900">{formatTaskName(item.task_type_code)}</span>
                  <Badge variant="outline" className={getRiskColor(item.risk_category) + " text-xs"}>
                    {item.risk_category === 'high' && <AlertTriangle className="h-3 w-3 mr-0.5 inline" />}
                    {getRiskLabel(item.risk_category)}
                  </Badge>
                  <Badge variant="outline" className="bg-slate-100 text-slate-700 border-slate-300 text-xs">
                    {item.open_tasks} open tasks
                  </Badge>
                </div>
              </button>

              {isExpanded && (
                <div className="p-3 bg-white">
                  <div className="grid grid-cols-1 gap-3">
                    {/* Task Summary */}
                    <div className="flex items-center gap-4 pb-2 border-b border-slate-200">
                      <div>
                        <p className="text-xs text-slate-600">Total Tasks</p>
                        <p className="text-lg font-semibold text-slate-900">{item.total_tasks}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Open Tasks</p>
                        <p className="text-lg font-semibold text-slate-900">{item.open_tasks}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-600">Completion Rate</p>
                        <p className="text-lg font-semibold text-slate-900">
                          {Math.round(((item.total_tasks - item.open_tasks) / item.total_tasks) * 100)}%
                        </p>
                      </div>
                    </div>

                    {/* Risk Factors */}
                    {item.top_risk_factors && item.top_risk_factors.length > 0 && (
                      <div>
                        <h4 className="text-xs text-slate-700 mb-1.5 flex items-center gap-2">
                          <span className="inline-block w-1 h-3 bg-red-500 rounded"></span>
                          Top Risk Factors
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {item.top_risk_factors.map(([factor, count], idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="bg-red-50 text-red-700 border-red-300 text-xs py-0.5 px-2"
                            >
                              {factor}
                              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-xs bg-red-200 text-red-800 rounded-full">
                                {count}
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Clinical Flags */}
                    {item.top_flags && item.top_flags.length > 0 && (
                      <div>
                        <h4 className="text-xs text-slate-700 mb-1.5 flex items-center gap-2">
                          <span className="inline-block w-1 h-3 bg-orange-500 rounded"></span>
                          Clinical Flags
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {item.top_flags.map(([flag, count], idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="bg-orange-50 text-orange-700 border-orange-300 text-xs py-0.5 px-2"
                            >
                              {flag}
                              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-xs bg-orange-200 text-orange-800 rounded-full">
                                {count}
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Patient Tags */}
                    {item.top_badges && item.top_badges.length > 0 && (
                      <div>
                        <h4 className="text-xs text-slate-700 mb-1.5 flex items-center gap-2">
                          <span className="inline-block w-1 h-3 bg-blue-500 rounded"></span>
                          Patient Tags
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {item.top_badges.map(([badge, count], idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-300 text-xs py-0.5 px-2"
                            >
                              {badge}
                              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 text-xs bg-blue-200 text-blue-800 rounded-full">
                                {count}
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}