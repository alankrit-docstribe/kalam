import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Activity, Stethoscope, AlertTriangle, ClipboardList, FileText, TrendingUp, Heart, Brain, Wind, Zap, User, Calendar, Pill, FlaskConical, History, DollarSign, Shield, Flag, Target, CheckCircle2, XCircle, Clock, TrendingDown, Users, Phone, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface ClinicalSummaryProps {
  visitNumber: number;
  onBack: () => void;
}

// Visit data mapping
const visitData: Record<number, {
  doctor: string;
  department: string;
  date: string;
}> = {
  5: { doctor: 'Dr. Sarah Johnson', department: 'Cardiology', date: 'Oct 1, 2025' },
  4: { doctor: 'Dr. Michael Chen', department: 'Internal Medicine', date: 'Sep 28-30, 2025' },
  3: { doctor: 'Dr. Priya Sharma', department: 'General Surgery', date: 'Sep 25-27, 2025' },
  2: { doctor: 'Dr. Robert Williams', department: 'Endocrinology', date: 'Sep 18-20, 2025' },
  1: { doctor: 'Dr. Anjali Patel', department: 'Family Medicine', date: 'Sep 10-15, 2025' },
};

export function ClinicalSummary({ visitNumber, onBack }: ClinicalSummaryProps) {
  const visit = visitData[visitNumber];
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
          <Badge variant="outline" className="text-xs px-2 py-0.5" style={{ borderColor: '#10b981', color: '#059669', backgroundColor: '#10b98110' }}>
            Active
          </Badge>
          <Badge variant="outline" className="text-xs px-2 py-0.5" style={{ borderColor: '#13538a', color: '#13538a', backgroundColor: '#13538a10' }}>
            In Treatment
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-5">
        {/* Risk Overview Bar - Top Priority */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Risk Level */}
          <Card className="border-l-4 shadow-md" style={{ borderLeftColor: '#ef4444' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Risk Level</div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" style={{ color: '#ef4444' }} />
                    <span className="font-semibold" style={{ color: '#ef4444' }}>CRITICAL</span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                  Rising
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Chronic Flag */}
          <Card className="border-l-4 shadow-md" style={{ borderLeftColor: '#f59e0b' }}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Chronic Status</div>
                  <div className="flex items-center gap-2">
                    <Flag className="w-5 h-5" style={{ color: '#f59e0b' }} />
                    <span className="font-semibold" style={{ color: '#f59e0b' }}>CHRONIC</span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b', border: '1px solid #f59e0b' }}>
                  Active
                </Badge>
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
                    <span className="font-semibold" style={{ color: '#8b5cf6' }}>3 Critical</span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                  Urgent
                </Badge>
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
                    <span className="font-semibold" style={{ color: '#10b981' }}>₹85,000</span>
                  </div>
                </div>
                <Badge className="text-xs" style={{ backgroundColor: '#10b98120', color: '#10b981', border: '1px solid #10b981' }}>
                  5 Actions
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
                  3 Active
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg border-2" style={{ borderColor: '#ef4444', backgroundColor: '#ef444410' }}>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Acute ST Elevation MI</div>
                    <div className="text-xs text-gray-600 mt-1">Immediate PCI required within 90 minutes</div>
                    <Badge className="mt-2 text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                      IMMEDIATE
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">New Onset AFib with RVR</div>
                    <div className="text-xs text-gray-600 mt-1">Rate control and anticoagulation</div>
                    <Badge className="mt-2 text-xs" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                      Within 24 hours
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Uncontrolled Diabetes (HbA1c 8.2%)</div>
                    <div className="text-xs text-gray-600 mt-1">Insulin therapy consideration</div>
                    <Badge className="mt-2 text-xs" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                      This admission
                    </Badge>
                  </div>
                </div>
              </div>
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
                <Badge className="ml-auto text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                  Critical Priority
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #3f51b510, #13538a10)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Scheduled Date</div>
                    <div className="font-semibold text-gray-900">Oct 8, 2025</div>
                  </div>
                  <Badge className="text-xs" style={{ backgroundColor: '#ef444420', color: '#ef4444', border: '1px solid #ef4444' }}>
                    7 days
                  </Badge>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">Dr. Sarah Johnson</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">Post-Discharge Cardiology</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-gray-700">Cardiology OPD</span>
                  </div>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                <div className="text-xs font-medium text-gray-900 mb-1">Follow-up Focus</div>
                <ul className="text-xs text-gray-700 space-y-1 pl-3">
                  <li>• Post-PCI wound check</li>
                  <li>• Medication review and compliance</li>
                  <li>• Cardiac rehabilitation enrollment</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Row - Current Condition & Assessment (2 columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Current Condition */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#13538a' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #13538a05, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#13538a20' }}>
                  <Activity className="w-5 h-5" style={{ color: '#13538a' }} />
                </div>
                <span style={{ color: '#13538a' }}>Current Condition</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-700 leading-relaxed">
                Patient is currently stable with ongoing management of cardiovascular disease. Presenting with intermittent chest pain and shortness of breath on exertion. Blood pressure controlled with medication. Recent ECG shows ST elevation in inferior leads suggestive of myocardial infarction requiring immediate intervention.
              </p>
              <div className="mt-4 pt-4 border-t flex items-center gap-2">
                <Badge style={{ backgroundColor: '#10b98120', color: '#059669', border: '1px solid #10b981' }}>
                  Stable
                </Badge>
                <Badge style={{ backgroundColor: '#f59e0b20', color: '#d97706', border: '1px solid #f59e0b' }}>
                  Monitoring Required
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Current Assessment */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#3f51b5' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #3f51b505, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#3f51b520' }}>
                  <FileText className="w-5 h-5" style={{ color: '#3f51b5' }} />
                </div>
                <span style={{ color: '#3f51b5' }}>Current Assessment</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <div className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <div className="w-1 h-4 rounded" style={{ backgroundColor: '#ef4444' }}></div>
                  Primary Diagnosis
                </div>
                <p className="text-gray-700 pl-3">Acute Myocardial Infarction (Inferior Wall MI) - STEMI</p>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                  <div className="w-1 h-4 rounded" style={{ backgroundColor: '#f59e0b' }}></div>
                  Secondary Diagnoses
                </div>
                <div className="pl-3 space-y-1.5">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5" style={{ backgroundColor: '#13538a' }}></div>
                    <span className="text-gray-700">Essential Hypertension (controlled)</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5" style={{ backgroundColor: '#13538a' }}></div>
                    <span className="text-gray-700">Type 2 Diabetes Mellitus</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5" style={{ backgroundColor: '#13538a' }}></div>
                    <span className="text-gray-700">Hyperlipidemia</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full mt-1.5" style={{ backgroundColor: '#13538a' }}></div>
                    <span className="text-gray-700">Atrial Fibrillation (new onset)</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t">
                <div className="font-medium text-gray-900 mb-2">Clinical Status</div>
                <p className="text-gray-700 text-xs leading-relaxed">
                  Patient hemodynamically stable. Troponin levels elevated. Requires urgent coronary angiography and possible PCI.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Current Complaints & Symptoms Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Current Complaints */}
          <Card className="lg:col-span-2 border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#10b981' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #10b98105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
                  <Stethoscope className="w-5 h-5" style={{ color: '#10b981' }} />
                </div>
                <span style={{ color: '#10b981' }}>Current Complaints</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                  <div className="p-1.5 rounded-full mt-0.5" style={{ backgroundColor: '#ef444420' }}>
                    <Heart className="w-4 h-4" style={{ color: '#ef4444' }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Chest Pain</div>
                    <p className="text-xs text-gray-600 mt-0.5">Radiating to left arm - intermittent, worse with physical activity</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                  <div className="p-1.5 rounded-full mt-0.5" style={{ backgroundColor: '#3b82f620' }}>
                    <Wind className="w-4 h-4" style={{ color: '#3b82f6' }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Shortness of Breath</div>
                    <p className="text-xs text-gray-600 mt-0.5">On exertion, relieved by rest</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                  <div className="p-1.5 rounded-full mt-0.5" style={{ backgroundColor: '#f59e0b20' }}>
                    <Zap className="w-4 h-4" style={{ color: '#f59e0b' }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Fatigue</div>
                    <p className="text-xs text-gray-600 mt-0.5">Reduced exercise tolerance over past 3 weeks</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50/50 hover:bg-gray-100/50 transition-colors">
                  <div className="p-1.5 rounded-full mt-0.5" style={{ backgroundColor: '#8b5cf620' }}>
                    <Activity className="w-4 h-4" style={{ color: '#8b5cf6' }} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">Palpitations</div>
                    <p className="text-xs text-gray-600 mt-0.5">Occasional irregular heartbeat</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Symptoms by System */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#8b5cf6' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #8b5cf605, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#8b5cf620' }}>
                  <ClipboardList className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                </div>
                <span style={{ color: '#8b5cf6' }}>Symptoms</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-medium text-gray-900 mb-1.5 flex items-center gap-2">
                    <Heart className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
                    Cardiovascular
                  </div>
                  <div className="pl-5 space-y-1 text-gray-700">
                    <div>• Chest pain</div>
                    <div>• Palpitations</div>
                    <div>• Dyspnea</div>
                  </div>
                </div>
                <div>
                  <div className="font-medium text-gray-900 mb-1.5 flex items-center gap-2">
                    <Wind className="w-3.5 h-3.5" style={{ color: '#3b82f6' }} />
                    Respiratory
                  </div>
                  <div className="pl-5 space-y-1 text-gray-700">
                    <div>• Shortness of breath</div>
                    <div>• Orthopnea</div>
                  </div>
                </div>
                <div>
                  <div className="font-medium text-gray-900 mb-1.5 flex items-center gap-2">
                    <User className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                    General
                  </div>
                  <div className="pl-5 space-y-1 text-gray-700">
                    <div>• Fatigue</div>
                    <div>• Weakness</div>
                    <div>• Reduced appetite</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Risk Factors - Full Width */}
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-medium text-gray-500 uppercase mb-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-orange-200 to-transparent"></div>
                  <span>Modifiable Risk Factors</span>
                  <div className="h-px flex-1 bg-gradient-to-l from-orange-200 to-transparent"></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    Hypertension
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    Hyperlipidemia
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    Type 2 DM
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    Obesity (BMI 32)
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border col-span-2" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40', color: '#d97706' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#f59e0b' }}></div>
                    Sedentary Lifestyle
                  </div>
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-500 uppercase mb-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-gradient-to-r from-red-200 to-transparent"></div>
                  <span>Non-Modifiable Risk Factors</span>
                  <div className="h-px flex-1 bg-gradient-to-l from-red-200 to-transparent"></div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#ef444410', borderColor: '#ef444440', color: '#dc2626' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
                    Family History
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border" style={{ backgroundColor: '#ef444410', borderColor: '#ef444440', color: '#dc2626' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
                    Age 65+
                  </div>
                  <div className="px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border col-span-2" style={{ backgroundColor: '#ef444410', borderColor: '#ef444440', color: '#dc2626' }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ef4444' }}></div>
                    Male Gender
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>



        {/* Medical History - 3 Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Past Medical & Surgical History */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#6366f1' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #6366f105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#6366f120' }}>
                  <History className="w-5 h-5" style={{ color: '#6366f1' }} />
                </div>
                <span style={{ color: '#6366f1' }}>History</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <div className="font-medium text-gray-900 mb-2 text-xs">Past Medical</div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 p-2 rounded border border-gray-200 bg-gray-50/50">
                    <Calendar className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#13538a' }} />
                    <div>
                      <div className="font-medium text-gray-900">Hypertension</div>
                      <div className="text-gray-600">Since 2018 • Amlodipine 5mg</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 rounded border border-gray-200 bg-gray-50/50">
                    <Calendar className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#13538a' }} />
                    <div>
                      <div className="font-medium text-gray-900">Type 2 DM</div>
                      <div className="text-gray-600">Since 2020 • Metformin 1000mg BD</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 rounded border border-gray-200 bg-gray-50/50">
                    <Calendar className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#13538a' }} />
                    <div>
                      <div className="font-medium text-gray-900">Hyperlipidemia</div>
                      <div className="text-gray-600">Since 2019 • Atorvastatin 40mg</div>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-2 text-xs">Surgical</div>
                <div className="space-y-1.5 text-gray-700 pl-2">
                  <div>• Cholecystectomy - Sept 2025</div>
                  <div>• Appendectomy - 2010</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Medications */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#10b981' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #10b98105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
                  <Pill className="w-5 h-5" style={{ color: '#10b981' }} />
                </div>
                <span style={{ color: '#10b981' }}>Medications</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#13538a10' }}>
                <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#13538a' }}></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Amlodipine 5mg</div>
                  <div className="text-gray-600">Once daily</div>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#13538a10' }}>
                <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#13538a' }}></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Metformin 1000mg</div>
                  <div className="text-gray-600">Twice daily</div>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#13538a10' }}>
                <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#13538a' }}></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Atorvastatin 40mg</div>
                  <div className="text-gray-600">Once daily at bedtime</div>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#13538a10' }}>
                <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#13538a' }}></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Aspirin 75mg</div>
                  <div className="text-gray-600">Once daily</div>
                </div>
              </div>
              <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#ef444410', border: '1px solid #ef444440' }}>
                <div className="w-2 h-2 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: '#ef4444' }}></div>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">Warfarin 5mg</div>
                  <div className="text-gray-600">Once daily (New - AFib)</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Allergies & Family History */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#ef4444' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #ef444405, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#ef444420' }}>
                  <AlertTriangle className="w-5 h-5" style={{ color: '#ef4444' }} />
                </div>
                <span style={{ color: '#ef4444' }}>Allergies & Family</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <div className="font-medium text-gray-900 mb-2">Allergies</div>
                <div className="p-3 rounded-lg border-2 border-dashed" style={{ borderColor: '#10b981', backgroundColor: '#10b98110' }}>
                  <div className="flex items-center gap-2 text-green-700">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10b981' }}></div>
                    <span className="font-medium">No known drug allergies</span>
                  </div>
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-900 mb-2">Family History</div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#ef444410' }}>
                    <User className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
                    <div>
                      <div className="font-medium text-gray-900">Father</div>
                      <div className="text-gray-600">MI at age 62, deceased</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#f59e0b10' }}>
                    <User className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
                    <div>
                      <div className="font-medium text-gray-900">Mother</div>
                      <div className="text-gray-600">Type 2 DM, Hypertension</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 rounded" style={{ backgroundColor: '#f59e0b10' }}>
                    <User className="w-3 h-3 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
                    <div>
                      <div className="font-medium text-gray-900">Sibling</div>
                      <div className="text-gray-600">Hyperlipidemia</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Differential Diagnosis & Key Clinical Factors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* DDx */}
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
              <div className="flex items-center justify-between p-3 rounded-lg border-2" style={{ borderColor: '#10b981', backgroundColor: '#10b98110' }}>
                <div className="flex items-center gap-3 flex-1">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" style={{ color: '#10b981' }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">Acute MI (STEMI)</div>
                    <div className="text-xs text-gray-600">Confirmed - Primary diagnosis</div>
                  </div>
                </div>
                <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#10b981', color: 'white' }}>
                  95%
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border" style={{ borderColor: '#ef444440', backgroundColor: '#ef444410' }}>
                <div className="flex items-center gap-3 flex-1">
                  <XCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#ef4444' }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">Unstable Angina</div>
                    <div className="text-xs text-gray-600">Ruled out - Troponin elevation</div>
                  </div>
                </div>
                <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#6b7280', color: 'white' }}>
                  60%
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="flex items-center gap-3 flex-1">
                  <Clock className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">Aortic Dissection</div>
                    <div className="text-xs text-gray-600">Pending - CT Angiography needed</div>
                  </div>
                </div>
                <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                  15%
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border" style={{ borderColor: '#9ca3af40', backgroundColor: '#9ca3af10' }}>
                <div className="flex items-center gap-3 flex-1">
                  <XCircle className="w-4 h-4 flex-shrink-0" style={{ color: '#6b7280' }} />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-gray-900">Pulmonary Embolism</div>
                    <div className="text-xs text-gray-600">Ruled out - D-dimer negative</div>
                  </div>
                </div>
                <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#6b7280', color: 'white' }}>
                  10%
                </Badge>
              </div>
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
              <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#ef444440', backgroundColor: '#ef444410' }}>
                <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#ef444420' }}>
                  <TrendingUp className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">Elevated Troponin I</span>
                    <Badge className="text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                      Critical
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600">12.5 ng/mL • Lab Finding • Rising</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#ef444440', backgroundColor: '#ef444410' }}>
                <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#ef444420' }}>
                  <Activity className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">ST Elevation</span>
                    <Badge className="text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                      Critical
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600">Leads II, III, aVF • ECG Finding • Stable</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#f59e0b20' }}>
                  <TrendingDown className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">LVEF 40% (Reduced)</span>
                    <Badge className="text-xs" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                      High
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600">Cardiac Function • Declining</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#f59e0b20' }}>
                  <TrendingUp className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm text-gray-900">BP 160/95 mmHg</span>
                    <Badge className="text-xs" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                      Moderate
                    </Badge>
                  </div>
                  <div className="text-xs text-gray-600">Vital Signs • Rising</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Critical Care Gaps & Revenue Potential */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Critical Care Gaps */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#8b5cf6' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #8b5cf605, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#8b5cf620' }}>
                  <Shield className="w-5 h-5" style={{ color: '#8b5cf6' }} />
                </div>
                <span style={{ color: '#8b5cf6' }}>Critical Care Gaps</span>
                <Badge className="ml-auto text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                  3 Gaps
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg border-2" style={{ borderColor: '#ef4444', backgroundColor: '#ef444410' }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#ef4444' }} />
                    <span className="font-medium text-sm text-gray-900">Cardiac Catheterization pending</span>
                  </div>
                  <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                    Critical
                  </Badge>
                </div>
                <div className="text-xs text-gray-600 ml-6">Delay may worsen cardiac function</div>
                <div className="flex items-center gap-1 mt-2 ml-6">
                  <Clock className="w-3 h-3" style={{ color: '#ef4444' }} />
                  <span className="text-xs" style={{ color: '#ef4444' }}>Due now</span>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
                    <span className="font-medium text-sm text-gray-900">Echocardiogram not completed</span>
                  </div>
                  <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                    High
                  </Badge>
                </div>
                <div className="text-xs text-gray-600 ml-6">Required for treatment planning</div>
                <div className="flex items-center gap-1 mt-2 ml-6">
                  <Clock className="w-3 h-3" style={{ color: '#f59e0b' }} />
                  <span className="text-xs" style={{ color: '#f59e0b' }}>2 days overdue</span>
                </div>
              </div>
              <div className="p-3 rounded-lg border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: '#f59e0b' }} />
                    <span className="font-medium text-sm text-gray-900">HbA1c monitoring overdue</span>
                  </div>
                  <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                    Moderate
                  </Badge>
                </div>
                <div className="text-xs text-gray-600 ml-6">Diabetes management at risk</div>
                <div className="flex items-center gap-1 mt-2 ml-6">
                  <Clock className="w-3 h-3" style={{ color: '#f59e0b' }} />
                  <span className="text-xs" style={{ color: '#f59e0b' }}>14 days overdue</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Revenue Potential */}
          <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#10b981' }}>
            <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #10b98105, transparent)' }}>
              <CardTitle className="flex items-center gap-2 text-base">
                <div className="p-2 rounded-lg" style={{ backgroundColor: '#10b98120' }}>
                  <DollarSign className="w-5 h-5" style={{ color: '#10b981' }} />
                </div>
                <span style={{ color: '#10b981' }}>Revenue Potential</span>
                <Badge className="ml-auto text-xs font-semibold" style={{ backgroundColor: '#10b981', color: 'white' }}>
                  ₹85,000
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                  <span className="text-sm text-gray-900">Cardiac Catheterization</span>
                </div>
                <span className="font-medium text-sm" style={{ color: '#10b981' }}>₹45,000</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                  <span className="text-sm text-gray-900">ICU Admission (3 days)</span>
                </div>
                <span className="font-medium text-sm" style={{ color: '#10b981' }}>₹30,000</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                  <span className="text-sm text-gray-900">Lab Work (Troponin, BNP, Lipids)</span>
                </div>
                <span className="font-medium text-sm" style={{ color: '#10b981' }}>₹4,500</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                  <span className="text-sm text-gray-900">Cardiology Consultation</span>
                </div>
                <span className="font-medium text-sm" style={{ color: '#10b981' }}>₹2,500</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg" style={{ backgroundColor: '#13538a10' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#13538a' }}></div>
                  <span className="text-sm text-gray-900">Medications (30 days)</span>
                </div>
                <span className="font-medium text-sm" style={{ color: '#10b981' }}>₹3,000</span>
              </div>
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
              <span style={{ color: '#3f51b5' }}>Care Continuity - Future of Health (FoH)</span>
              <Badge className="ml-auto text-xs" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                High Risk Patient
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* FoH Score */}
            <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #3f51b510, #13538a10)' }}>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-xs text-gray-500 mb-1">FoH Risk Score</div>
                  <div className="text-2xl font-semibold" style={{ color: '#ef4444' }}>72/100</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500 mb-1">Category</div>
                  <Badge style={{ backgroundColor: '#ef4444', color: 'white' }}>
                    High Risk
                  </Badge>
                </div>
              </div>
              <Progress value={72} className="h-2" style={{ backgroundColor: '#e5e7eb' }} />
            </div>

            {/* Predicted Outcomes */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-3">Predicted Outcomes</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg text-center border" style={{ borderColor: '#ef444440', backgroundColor: '#ef444410' }}>
                  <div className="text-xs text-gray-500 mb-1">30-day Readmission</div>
                  <div className="font-semibold" style={{ color: '#ef4444' }}>45%</div>
                </div>
                <div className="p-3 rounded-lg text-center border" style={{ borderColor: '#f59e0b40', backgroundColor: '#f59e0b10' }}>
                  <div className="text-xs text-gray-500 mb-1">90-day Mortality</div>
                  <div className="font-semibold" style={{ color: '#f59e0b' }}>12%</div>
                </div>
                <div className="p-3 rounded-lg text-center border" style={{ borderColor: '#10b98140', backgroundColor: '#10b98110' }}>
                  <div className="text-xs text-gray-500 mb-1">Quality of Life</div>
                  <div className="text-xs font-semibold" style={{ color: '#10b981' }}>Moderate Improvement</div>
                </div>
              </div>
            </div>

            {/* Recommended Interventions */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-3">Recommended Interventions</div>
              <div className="space-y-2">
                <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                  <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#ef444420' }}>
                    <Heart className="w-3.5 h-3.5" style={{ color: '#ef4444' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900">Cardiac Rehabilitation Program</span>
                      <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#ef4444', color: 'white' }}>
                        High Priority
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600">Post-discharge • Reduce readmission by 30%</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                  <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#f59e0b20' }}>
                    <User className="w-3.5 h-3.5" style={{ color: '#f59e0b' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900">Home Health Nursing (2x/week)</span>
                      <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#f59e0b', color: 'white' }}>
                        High Priority
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600">First 4 weeks • Medication compliance monitoring</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ borderColor: '#3f51b540', backgroundColor: '#3f51b510' }}>
                  <div className="p-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#10b98120' }}>
                    <Activity className="w-3.5 h-3.5" style={{ color: '#10b981' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-gray-900">Telehealth Monitoring</span>
                      <Badge className="text-xs flex-shrink-0" style={{ backgroundColor: '#10b98140', color: '#10b981', border: '1px solid #10b981' }}>
                        Moderate
                      </Badge>
                    </div>
                    <div className="text-xs text-gray-600">Ongoing • Early detection of complications</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Care Team */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-3">Care Team</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4" style={{ color: '#13538a' }} />
                    <span className="text-xs font-medium text-gray-900">Primary Cardiologist</span>
                  </div>
                  <div className="text-sm text-gray-900">Dr. Sarah Johnson</div>
                  <div className="flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-600">Ext: 2341</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4" style={{ color: '#13538a' }} />
                    <span className="text-xs font-medium text-gray-900">Endocrinologist</span>
                  </div>
                  <div className="text-sm text-gray-900">Dr. Robert Williams</div>
                  <div className="flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-600">Ext: 2856</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4" style={{ color: '#13538a' }} />
                    <span className="text-xs font-medium text-gray-900">Case Manager</span>
                  </div>
                  <div className="text-sm text-gray-900">Nurse Maria Rodriguez</div>
                  <div className="flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-600">Ext: 3102</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Progression - Full Width */}
        <Card className="border-l-4 shadow-md hover:shadow-lg transition-shadow" style={{ borderLeftColor: '#13538a' }}>
          <CardHeader className="pb-3" style={{ background: 'linear-gradient(to right, #13538a05, transparent)' }}>
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="p-2 rounded-lg" style={{ backgroundColor: '#13538a20' }}>
                <TrendingUp className="w-5 h-5" style={{ color: '#13538a' }} />
              </div>
              <span style={{ color: '#13538a' }}>Clinical Progression</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Timeline of events - Horizontal layout on larger screens */}
              <div className="relative">
                <div className="absolute left-0 right-0 top-4 h-0.5 hidden lg:block" style={{ background: 'linear-gradient(to right, #ef4444, #3b82f6, #10b981, #f59e0b, #9ca3af)' }}></div>
                
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                  {/* Visit 5 - Current */}
                  <div className="relative">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg z-10" style={{ backgroundColor: '#ef4444', border: '3px solid white' }}>
                        <span className="text-xs font-bold text-white">5</span>
                      </div>
                      <div className="mt-3 text-center lg:text-left w-full">
                        <div className="text-xs font-medium text-gray-900 mb-1">Oct 1, 2025</div>
                        <div className="text-xs text-gray-600 leading-relaxed p-3 rounded-lg border" style={{ backgroundColor: '#ef444410', borderColor: '#ef444440' }}>
                          <div className="font-medium" style={{ color: '#ef4444' }}>Current Visit</div>
                          Acute chest pain. ECG shows STEMI. Urgent cardiac intervention required.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visit 4 */}
                  <div className="relative">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg z-10" style={{ backgroundColor: '#3b82f6', border: '3px solid white' }}>
                        <span className="text-xs font-bold text-white">4</span>
                      </div>
                      <div className="mt-3 text-center lg:text-left w-full">
                        <div className="text-xs font-medium text-gray-900 mb-1">Sep 28-30, 2025</div>
                        <div className="text-xs text-gray-600 leading-relaxed p-3 rounded-lg border" style={{ backgroundColor: '#3b82f610', borderColor: '#3b82f640' }}>
                          AFib diagnosed. Started anticoagulation. Cardiology referral.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visit 3 */}
                  <div className="relative">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg z-10" style={{ backgroundColor: '#10b981', border: '3px solid white' }}>
                        <span className="text-xs font-bold text-white">3</span>
                      </div>
                      <div className="mt-3 text-center lg:text-left w-full">
                        <div className="text-xs font-medium text-gray-900 mb-1">Sep 25-27, 2025</div>
                        <div className="text-xs text-gray-600 leading-relaxed p-3 rounded-lg border" style={{ backgroundColor: '#10b98110', borderColor: '#10b98140' }}>
                          Post-op cholecystectomy. Good recovery. Discharged.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visit 2 */}
                  <div className="relative">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg z-10" style={{ backgroundColor: '#f59e0b', border: '3px solid white' }}>
                        <span className="text-xs font-bold text-white">2</span>
                      </div>
                      <div className="mt-3 text-center lg:text-left w-full">
                        <div className="text-xs font-medium text-gray-900 mb-1">Sep 18-20, 2025</div>
                        <div className="text-xs text-gray-600 leading-relaxed p-3 rounded-lg border" style={{ backgroundColor: '#f59e0b10', borderColor: '#f59e0b40' }}>
                          Endocrinology review. HbA1c 8.2%. Medication adjusted.
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Visit 1 */}
                  <div className="relative">
                    <div className="flex flex-col items-center lg:items-start">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg z-10" style={{ backgroundColor: '#9ca3af', border: '3px solid white' }}>
                        <span className="text-xs font-bold text-white">1</span>
                      </div>
                      <div className="mt-3 text-center lg:text-left w-full">
                        <div className="text-xs font-medium text-gray-900 mb-1">Sep 10-15, 2025</div>
                        <div className="text-xs text-gray-600 leading-relaxed p-3 rounded-lg border" style={{ backgroundColor: '#9ca3af10', borderColor: '#9ca3af40' }}>
                          Routine check-up. Fatigue and back pain. Physiotherapy referral.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t-2" style={{ borderColor: '#13538a20' }}>
                <div className="p-4 rounded-lg" style={{ background: 'linear-gradient(135deg, #13538a05, #3f51b505)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4" style={{ color: '#13538a' }} />
                    <div className="font-medium text-gray-900 text-sm">Overall Trajectory</div>
                  </div>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    Patient's condition has deteriorated over the past month with development of new cardiovascular complications. Initial presentation was routine follow-up for chronic conditions, followed by surgical intervention for cholecystitis. Subsequently developed atrial fibrillation, and now presenting with acute MI. Requires intensive cardiac care and long-term management of multiple comorbidities.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
