'use client'

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Users, Phone, Hash, Activity, ChevronDown, ChevronRight } from "lucide-react";

interface Patient {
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
}

interface HighRiskPatientsProps {
  highRisk: {
    chips: Array<{
      risk_category: string;
      label: string;
      patient_count: number;
    }>;
    lists: {
      high: Patient[];
    };
  };
}

interface CategoryGroup {
  key: string;
  label: string;
  count: number;
  patients: Patient[];
  color: string;
}

export function HighRiskPatients({ highRisk }: HighRiskPatientsProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Group patients by categories
  const antenatalT1 = highRisk.lists.high.filter(p => p.context_type === "antenatal" && p.trimester === "T1");
  const antenatalT3 = highRisk.lists.high.filter(p => p.context_type === "antenatal" && p.trimester === "T3");
  const antenatalUnknown = highRisk.lists.high.filter(p => p.context_type === "antenatal" && p.trimester === "unknown");
  const clinical = highRisk.lists.high.filter(p => p.context_type !== "antenatal");

  const categories: CategoryGroup[] = [
    {
      key: "antenatal_t1",
      label: "Antenatal - Trimester 1",
      count: antenatalT1.length,
      patients: antenatalT1,
      color: "bg-pink-100 text-pink-700 border-pink-300"
    },
    {
      key: "antenatal_t3",
      label: "Antenatal - Trimester 3",
      count: antenatalT3.length,
      patients: antenatalT3,
      color: "bg-purple-100 text-purple-700 border-purple-300"
    },
    {
      key: "antenatal_unknown",
      label: "Antenatal - Unknown Trimester",
      count: antenatalUnknown.length,
      patients: antenatalUnknown,
      color: "bg-orange-100 text-orange-700 border-orange-300"
    },
    {
      key: "clinical",
      label: "Clinical (Non-Antenatal)",
      count: clinical.length,
      patients: clinical,
      color: "bg-red-100 text-red-700 border-red-300"
    }
  ].filter(cat => cat.count > 0);

  const toggleCategory = (key: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <Card className="p-4">
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <h2 className="text-base font-semibold text-slate-900">High Risk Patients</h2>
          <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300 text-xs">
            {highRisk.chips[0]?.patient_count || 0} total
          </Badge>
        </div>
        <p className="text-slate-600 text-xs">Click on categories to view patient details</p>
      </div>

      <div className="space-y-2">
        {categories.map((category) => (
          <div key={category.key} className="border border-slate-200 rounded-lg overflow-hidden">
            <button
              onClick={() => toggleCategory(category.key)}
              className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                {expandedCategories.has(category.key) ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-600" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                )}
                <span className="text-sm text-slate-900">{category.label}</span>
                <Badge variant="outline" className={category.color + " text-xs"}>
                  {category.count} patients
                </Badge>
              </div>
            </button>

            {expandedCategories.has(category.key) && (
              <div className="p-3 bg-white space-y-2">
                {category.patients.map((patient, index) => (
                  <div key={index} className="border border-slate-200 rounded-lg p-2.5 hover:bg-slate-50 transition-colors">
                    <div className="grid grid-cols-12 gap-3">
                      {/* Patient Info */}
                      <div className="col-span-3">
                        <p className="text-sm font-medium text-slate-900 mb-1">{patient.name}</p>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            {patient.uhid}
                          </p>
                          {patient.phone && (
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {patient.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Risk Score & Context */}
                      <div className="col-span-2">
                        <div className="flex flex-col gap-1">
                          {patient.overall_risk_score && (
                            <div className="flex items-center gap-1 mb-0.5">
                              <Activity className="h-3 w-3 text-red-600" />
                              <span className="text-xs text-slate-900">Risk: {patient.overall_risk_score}/10</span>
                            </div>
                          )}
                          {patient.context_type === "antenatal" && patient.trimester && (
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs w-fit">
                              {patient.trimester === "unknown" ? "Unknown" : `T${patient.trimester}`}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Tasks */}
                      <div className="col-span-1 text-center">
                        <p className="text-xs text-slate-600 mb-0.5">Tasks</p>
                        <p className="text-sm font-semibold text-slate-900">{patient.open_tasks}</p>
                        <p className="text-xs text-slate-500">of {patient.task_count}</p>
                      </div>

                      {/* Risk Factors */}
                      <div className="col-span-2">
                        <p className="text-xs text-slate-600 mb-1">Risk Factors</p>
                        <div className="flex flex-wrap gap-1">
                          {patient.risk_tags && patient.risk_tags.slice(0, 2).map((tag, idx) => (
                            <Badge key={idx} variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs py-0">
                              {tag}
                            </Badge>
                          ))}
                          {patient.risk_tags && patient.risk_tags.length > 2 && (
                            <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 text-xs py-0">
                              +{patient.risk_tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Clinical Flags */}
                      <div className="col-span-2">
                        <p className="text-xs text-slate-600 mb-1">Clinical Flags</p>
                        <div className="flex flex-wrap gap-1">
                          {patient.flags && patient.flags.slice(0, 2).map((flag, idx) => (
                            <Badge key={idx} variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-xs py-0">
                              {flag}
                            </Badge>
                          ))}
                          {patient.flags && patient.flags.length > 2 && (
                            <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 text-xs py-0">
                              +{patient.flags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Patient Tags */}
                      <div className="col-span-2">
                        <p className="text-xs text-slate-600 mb-1">Patient Tags</p>
                        <div className="flex flex-wrap gap-1">
                          {patient.badges && patient.badges.slice(0, 2).map((badge, idx) => (
                            <Badge key={idx} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs py-0">
                              {badge}
                            </Badge>
                          ))}
                          {patient.badges && patient.badges.length > 2 && (
                            <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 text-xs py-0">
                              +{patient.badges.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}