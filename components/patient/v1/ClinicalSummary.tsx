import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Activity, Stethoscope, AlertTriangle, ClipboardList, FileText, TrendingUp, Heart, Wind, Zap, User, Calendar, Pill, History, DollarSign, Shield, Flag, Target, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { ClinicalSummary as ClinicalSummaryType, Visit } from "@/lib/types/patient.types";

interface ClinicalSummaryProps {
  readonly visitNumber: number;
  readonly visitData: Visit;
  readonly clinicalSummary: ClinicalSummaryType;
  readonly onBack: () => void;
}

export function ClinicalSummary({ visitNumber, visitData, clinicalSummary, onBack }: ClinicalSummaryProps) {
  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const visit = {
    doctor: visitData.visit_info.doctor_name,
    department: visitData.visit_info.department || 'General',
    date: formatDate(visitData.visit_info.visit_date),
  };

  // Get risk color
  const getRiskColor = (category: string) => {
    if (category === 'critical') return '#ef4444';
    if (category === 'rising' || category === 'high') return '#f59e0b';
    return '#10b981';
  };

  const riskColor = getRiskColor(clinicalSummary.risk_stratification.risk_category);

  return (
    <div className="flex flex-col">
      {/* Compact Header with Back Button */}
      <div
        className="flex items-center justify-between gap-3 mb-4 pb-3 border-b flex-shrink-0"
        style={{
          borderColor: '#13538a30'
        }}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm hover:opacity-70 transition-opacity flex-shrink-0"
            style={{ color: '#13538a' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="h-4 w-px bg-gray-300" />
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <h2 className="font-semibold text-gray-900 text-sm">Clinical Summary - Visit {visitNumber}</h2>
            <span className="text-xs text-gray-500 truncate">{visit.date} • {visit.doctor} • {visit.department}</span>
          </div>
        </div>
        <div className="flex gap-1.5 flex-shrink-0">
          {clinicalSummary.operational_snapshot.badges.map((badge, idx) => (
            <Badge key={`badge-${idx}`} variant="outline" className="text-xs px-2 py-0.5" style={{ borderColor: '#13538a', color: '#13538a', backgroundColor: '#13538a10' }}>
              {badge}
            </Badge>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-5">
        {/* Risk Overview Bar - Top Priority */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Risk Level */}
          <Card className="border-l-4 shadow-md" style={{ borderLeftColor: riskColor }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Risk Level</div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" style={{ color: riskColor }} />
                    <span className="font-semibold uppercase" style={{ color: riskColor }}>
                      {clinicalSummary.risk_stratification.risk_category}
                    </span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: riskColor, color: 'white' }}>
                  Score: {clinicalSummary.risk_stratification.overall_risk_score}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Chronic Flag */}
          <Card className="border-l-4 shadow-md" style={{
            borderLeftColor: clinicalSummary.chronic_flag.has_chronic_disease ? '#f59e0b' : '#10b981'
          }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Chronic Status</div>
                  <div className="flex items-center gap-2">
                    <Flag className="w-5 h-5" style={{
                      color: clinicalSummary.chronic_flag.has_chronic_disease ? '#f59e0b' : '#10b981'
                    }} />
                    <span className="font-semibold" style={{
                      color: clinicalSummary.chronic_flag.has_chronic_disease ? '#f59e0b' : '#10b981'
                    }}>
                      {clinicalSummary.chronic_flag.has_chronic_disease ? 'CHRONIC' : 'NO CHRONIC'}
                    </span>
                  </div>
                </div>
                {clinicalSummary.chronic_flag.has_multiple_chronic_disease && (
                  <Badge className="text-xs" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b', border: '1px solid #f59e0b' }}>
                    Multiple
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Critical Care Gaps */}
          <Card className="border-l-4 shadow-md" style={{ borderLeftColor: '#8b5cf6' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Care Gaps</div>
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                    <span className="font-semibold" style={{ color: '#8b5cf6' }}>
                      {clinicalSummary.care_gaps_present.gaps.length} {clinicalSummary.care_gaps_present.gaps.length === 1 ? 'Gap' : 'Gaps'}
                    </span>
                  </div>
                </div>
                {clinicalSummary.care_gaps_present.care_gap_flag && (
                  <Badge className="text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                    Active
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Revenue Potential */}
          <Card className="border-l-4 shadow-md" style={{ borderLeftColor: '#10b981' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Revenue Potential</div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" style={{ color: '#10b981' }} />
                    <span className="font-semibold" style={{ color: '#10b981' }}>
                      ₹{clinicalSummary.operational_snapshot.revenue_potential.total_indian_rupees.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: '#10b98120', color: '#10b981', border: '1px solid #10b981' }}>
                  {clinicalSummary.operational_snapshot.revenue_potential.pending.length} Items
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Red Flags & Next Follow-up */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Red Flags */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#ef4444' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #ef444405, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#ef444420' }}>
                  <Flag className="w-5 h-5" style={{ color: '#ef4444' }} />
                </div>
                <span style={{ color: '#ef4444' }}>Red Flags</span>
                <Badge className="ml-auto text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                  {clinicalSummary.operational_snapshot.red_flags.length} Active
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {clinicalSummary.operational_snapshot.red_flags.length > 0 ? (
                clinicalSummary.operational_snapshot.red_flags.map((redFlag, idx) => {
                  const getSeverityColor = (severity: string) => {
                    if (severity === 'critical' || severity === 'immediate') return { border: '#ef4444', bg: '#ef444410', text: '#ef4444' };
                    if (severity === 'high') return { border: '#f59e0b', bg: '#f59e0b10', text: '#f59e0b' };
                    return { border: '#f59e0b40', bg: '#f59e0b10', text: '#f59e0b' };
                  };
                  const colors = getSeverityColor(redFlag.severity);

                  return (
                    <div key={`redflag-${idx}`} className="p-3 rounded-lg border" style={{ borderColor: colors.border, backgroundColor: colors.bg }}>
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: colors.text }} />
                        <div className="flex-1">
                          <div className="font-medium text-sm text-gray-900">{redFlag.flag}</div>
                          <div className="text-xs text-gray-600 mt-1">{redFlag.action}</div>
                          <Badge className="mt-2 text-xs" style={{ backgroundColor: colors.text, color: 'white' }}>
                            {redFlag.timeframe}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 rounded-lg border-2 border-dashed" style={{ borderColor: '#10b981', backgroundColor: '#10b98110' }}>
                  <div className="flex items-center gap-2 text-green-700 justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-sm font-medium">No red flags identified</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Next Follow-up */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#3f51b5' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #3f51b505, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#3f51b520' }}>
                  <Calendar className="w-5 h-5" style={{ color: '#3f51b5' }} />
                </div>
                <span style={{ color: '#3f51b5' }}>Next Follow-up</span>
                <Badge className="ml-auto text-xs" style={{ backgroundColor: '#3f51b5', color: 'white' }}>
                  {clinicalSummary.next_follow_up.priority.toUpperCase()}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #3f51b510, #13538a10)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Scheduled Date</div>
                    <div className="font-semibold text-gray-900">{clinicalSummary.next_follow_up.scheduled_date}</div>
                  </div>
                  <Badge className="text-xs" style={{ backgroundColor: '#3f51b520', color: '#3f51b5', border: '1px solid #3f51b5' }}>
                    {clinicalSummary.next_follow_up.days_from_now} days
                  </Badge>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">{clinicalSummary.next_follow_up.doctor_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">{clinicalSummary.next_follow_up.visit_type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">{clinicalSummary.next_follow_up.location}</span>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                <div className="text-xs font-medium text-gray-900 mb-1">Follow-up Focus</div>
                <ul className="text-xs text-gray-700 space-y-1 pl-3">
                  {clinicalSummary.next_follow_up.follow_up_focus.map((focus, idx) => (
                    <li key={`focus-${idx}`}>• {focus}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Risk Factors */}
        <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#f59e0b' }}>
          <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #f59e0b05, transparent)' }}>
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="p-2 rounded-lg" style={{ backgroundColor: '#f59e0b20' }}>
                <AlertTriangle className="w-5 h-5" style={{ color: '#f59e0b' }} />
              </div>
              <span style={{ color: '#f59e0b' }}>Risk Factors</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {clinicalSummary.clinical_condition.risk_factors.map((risk, idx) => (
                <div key={`risk-${idx}`} className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                  {risk}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Symptoms and Allergies */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Possible Symptoms */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#10b981' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #10b98105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
                  <Stethoscope className="w-5 h-5" style={{ color: '#10b981' }} />
                </div>
                <span style={{ color: '#10b981' }}>Possible Symptoms</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {clinicalSummary.clinical_condition.possible_symptoms.map((symptom, idx) => (
                  <div key={`symptom-${idx}`} className="p-3 rounded-lg border border-gray-200 bg-gray-50/50">
                    <div className="flex items-start gap-3">
                      <div className="p-1.5 rounded-full mt-0.5" style={{ backgroundColor: '#10b98120' }}>
                        <Heart className="w-4 h-4" style={{ color: '#10b981' }} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm text-gray-900">{symptom.condition}</div>
                        <div className="text-xs text-gray-600 mt-1">Severity: {symptom.severity}</div>
                        {symptom.evidence.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">Evidence: {symptom.evidence.join(', ')}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Allergies & Critical Medications */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#ef4444' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #ef444405, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#ef444420' }}>
                  <Pill className="w-5 h-5" style={{ color: '#ef4444' }} />
                </div>
                <span style={{ color: '#ef4444' }}>Allergies & Medications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <div className="font-medium text-gray-900 mb-2">Allergies</div>
                <div className="space-y-1.5">
                  {clinicalSummary.operational_snapshot.allergies.map((allergy, idx) => (
                    <div key={`allergy-${idx}`} className="p-3 rounded-lg border-2 border-dashed" style={{ borderColor: '#10b981', backgroundColor: '#10b98110' }}>
                      <div className="flex items-center gap-2 text-green-700">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10b981' }}></div>
                        <span className="font-medium">{allergy}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-2">Critical Medications</div>
                <div className="space-y-2">
                  {clinicalSummary.operational_snapshot.critical_medications.map((med, idx) => (
                    <div key={`med-${idx}`} className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#13538a10' }}>
                      <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#13538a' }}></div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{med}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Differential Diagnosis & Key Clinical Factors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Differential Diagnosis */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#6366f1' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #6366f105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#6366f120' }}>
                  <ClipboardList className="w-5 h-5" style={{ color: '#6366f1' }} />
                </div>
                <span style={{ color: '#6366f1' }}>Differential Diagnosis</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {clinicalSummary.differential_diagnoses.map((diagnosis, idx) => {
                const scoreColor = diagnosis.risk_score >= 7 ? '#10b981' : diagnosis.risk_score >= 5 ? '#f59e0b' : '#6b7280';
                return (
                  <div key={`diagnosis-${idx}`} className="flex items-center justify-between p-3 rounded-lg border" style={{ borderColor: `${scoreColor}40`, backgroundColor: `${scoreColor}10` }}>
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900">{diagnosis.disease_name}</div>
                        <div className="text-xs text-gray-600">{diagnosis.department}</div>
                        {diagnosis.evidence && (
                          <div className="text-xs text-gray-500 mt-1">{diagnosis.evidence}</div>
                        )}
                      </div>
                    </div>
                    <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: scoreColor, color: 'white' }}>
                      {diagnosis.risk_score}/10
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Key Clinical Factors */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#13538a' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #13538a05, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#13538a20' }}>
                  <Target className="w-5 h-5" style={{ color: '#13538a' }} />
                </div>
                <span style={{ color: '#13538a' }}>Key Clinical Factors</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {clinicalSummary.operational_snapshot.key_clinical_factors.map((factor, idx) => (
                <div key={`factor-${idx}`} className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#13538a40', backgroundColor: '#13538a10' }}>
                  <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#13538a20' }}>
                    <TrendingUp className="w-3.5 h-3.5" style={{ color: '#13538a' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-gray-700">{factor}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Care Gaps & Revenue Potential */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Care Gaps */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#8b5cf6' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #8b5cf605, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#8b5cf620' }}>
                  <Shield className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                </div>
                <span style={{ color: '#8b5cf6' }}>Care Gaps</span>
                <Badge className="ml-auto text-xs" style={{ backgroundColor: '#8b5cf6', color: 'white' }}>
                  {clinicalSummary.care_gaps_present.gaps.length} Gaps
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {clinicalSummary.care_gaps_present.gaps.map((gap, idx) => {
                const priorityColor = gap.priority === 'high' ? '#ef4444' : gap.priority === 'medium' ? '#f59e0b' : '#10b981';
                return (
                  <div key={`gap-${idx}`} className="p-3 rounded-lg border" style={{ borderColor: `${priorityColor}40`, backgroundColor: `${priorityColor}10` }}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-1">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: priorityColor }} />
                        <span className="font-medium text-sm text-gray-900">{gap.gap}</span>
                      </div>
                      <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: priorityColor, color: 'white' }}>
                        {gap.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600 ml-6">{gap.impact}</div>
                    {gap.days_overdue > 0 && (
                      <div className="flex items-center gap-1 mt-2 ml-6">
                        <Clock className="w-3 h-3" style={{ color: priorityColor }} />
                        <span className="text-xs" style={{ color: priorityColor }}>{gap.days_overdue} days overdue</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Revenue Potential Details */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#10b981' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #10b98105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
                  <DollarSign className="w-5 h-5" style={{ color: '#10b981' }} />
                </div>
                <span style={{ color: '#10b981' }}>Revenue Potential</span>
                <Badge className="ml-auto text-xs font-semibold" style={{ backgroundColor: '#10b981', color: 'white' }}>
                  ₹{clinicalSummary.operational_snapshot.revenue_potential.total_indian_rupees.toLocaleString('en-IN')}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {clinicalSummary.operational_snapshot.revenue_potential.pending.map((item, idx) => (
                <div key={`revenue-${idx}`} className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                    <span className="text-sm text-gray-900">{item}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Care Continuity - Future of Health */}
        <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#3f51b5' }}>
          <CardHeader className="pb-3" style={{ background: 'linear-gradient(135deg, #3f51b505, #13538a05)' }}>
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="p-2 rounded-lg" style={{ backgroundColor: '#3f51b520' }}>
                <Sparkles className="w-5 h-5" style={{ color: '#3f51b5' }} />
              </div>
              <span style={{ color: '#3f51b5' }}>Care Continuity - Future of Health</span>
              <Badge className="ml-auto text-xs" style={{
                backgroundColor: clinicalSummary.operational_snapshot.care_continuum.future_of_health_category === 'high' ? '#10b981' :
                                 clinicalSummary.operational_snapshot.care_continuum.future_of_health_category === 'medium' ? '#f59e0b' : '#ef4444',
                color: 'white'
              }}>
                {clinicalSummary.operational_snapshot.care_continuum.future_of_health_category.toUpperCase()}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* FoH Score */}
            <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #3f51b510, #13538a10)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs text-gray-500 mb-1">FoH Health Score</div>
                  <div className="text-2xl font-semibold" style={{ color: '#3f51b5' }}>
                    {clinicalSummary.operational_snapshot.care_continuum.future_of_health_score}/100
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 mb-1">Category</div>
                  <Badge style={{
                    backgroundColor: clinicalSummary.operational_snapshot.care_continuum.future_of_health_category === 'high' ? '#10b981' :
                                     clinicalSummary.operational_snapshot.care_continuum.future_of_health_category === 'medium' ? '#f59e0b' : '#ef4444',
                    color: 'white'
                  }}>
                    {clinicalSummary.operational_snapshot.care_continuum.future_of_health_category.toUpperCase()}
                  </Badge>
                </div>
              </div>
              <Progress value={clinicalSummary.operational_snapshot.care_continuum.future_of_health_score} className="h-2" />
            </div>

            {/* Recommended Interventions */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-3">Recommended Care Actions</div>
              <div className="space-y-2">
                {clinicalSummary.operational_snapshot.care_continuum.recommended.map((recommendation, idx) => (
                  <div key={`rec-${idx}`} className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                    <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#3f51b520' }}>
                      <Activity className="w-3.5 h-3.5" style={{ color: '#3f51b5' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-700">{recommendation}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
