import { Calendar, FileText, CheckCircle2, XCircle, Clock, Bed, Scan, TestTube, UserCheck, Pill, FileBarChart } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TimelineTask {
  id: string;
  title: string;
  type: string;
  category: string;
  createdDate: string;
  status: 'pending' | 'booked' | 'billed' | 'declined';
  visitNumber: number;
  appointmentDate?: string;
  billAmount?: string;
  prescriptionImage?: string;
  visitDoctor?: string;
  visitDepartment?: string;
}

interface Visit {
  visitNumber: number;
  visitDate: string;
  doctor: string;
  department: string;
  tasks: TimelineTask[];
}

interface TimelineViewProps {
  tasks: TimelineTask[];
  onTaskClick?: (task: TimelineTask) => void;
  onClinicalSummaryClick?: (visitNumber: number) => void;
}

// Category icons mapping
const categoryIcons: Record<string, any> = {
  'IP Admission': Bed,
  'Radiology': Scan,
  'Lab Tests': TestTube,
  'Referrals': UserCheck,
  'Follow up': Calendar,
  'Medication': Pill,
};

// Category colors for visual differentiation
const categoryColors: Record<string, string> = {
  'IP Admission': '#3f51b5',
  'Radiology': '#13538a',
  'Lab Tests': '#10b981',
  'Referrals': '#f59e0b',
  'Follow up': '#8b5cf6',
  'Medication': '#ec4899'
};

// Status badge styling
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'billed':
      return { 
        icon: CheckCircle2, 
        color: '#10b981', 
        bgColor: '#d1fae5', 
        label: 'Billed',
        textColor: '#065f46'
      };
    case 'booked':
      return { 
        icon: Calendar, 
        color: '#13538a', 
        bgColor: '#dbeafe', 
        label: 'Booked',
        textColor: '#1e3a8a'
      };
    case 'declined':
      return { 
        icon: XCircle, 
        color: '#dc2626', 
        bgColor: '#fee2e2', 
        label: 'Declined',
        textColor: '#991b1b'
      };
    default: // pending
      return { 
        icon: Clock, 
        color: '#f59e0b', 
        bgColor: '#fef3c7', 
        label: 'Pending',
        textColor: '#92400e'
      };
  }
};

export function TimelineView({ tasks, onTaskClick, onClinicalSummaryClick }: TimelineViewProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  // Group tasks by visit
  const visits: Visit[] = tasks.reduce((acc, task) => {
    let visit = acc.find(v => v.visitNumber === task.visitNumber);
    if (!visit) {
      visit = {
        visitNumber: task.visitNumber,
        visitDate: task.createdDate,
        doctor: task.visitDoctor || 'Unknown Doctor',
        department: task.visitDepartment || 'Unknown Department',
        tasks: []
      };
      acc.push(visit);
    }
    visit.tasks.push(task);
    return acc;
  }, [] as Visit[]);

  // Sort visits by number (descending - most recent first)
  visits.sort((a, b) => b.visitNumber - a.visitNumber);

  const handleTaskClick = (task: TimelineTask) => {
    setSelectedTaskId(task.id);
    onTaskClick?.(task);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Timeline Container */}
      <div className="relative">
        {/* Vertical Line */}
        <div 
          className="absolute left-4 top-0 bottom-0 w-0.5" 
          style={{ 
            background: 'linear-gradient(to bottom, #13538a 0%, #e5e7eb 100%)',
            opacity: 0.3
          }}
        />

        {/* Visits */}
        <div className="space-y-8">
          {visits.map((visit, visitIndex) => (
            <div key={visit.visitNumber} className="relative">
              {/* Visit Node */}
              <div className="flex items-start gap-4">
                {/* Timeline Node */}
                <div className="relative z-10 flex-shrink-0">
                  <div 
                    className="w-8 h-8 rounded-full border-3 bg-white flex items-center justify-center shadow-md"
                    style={{ borderColor: '#13538a', borderWidth: '3px' }}
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: '#13538a' }}
                    />
                  </div>
                </div>

                {/* Visit Content */}
                <div className="flex-1 pb-8">
                  {/* Visit Header */}
                  <div className="mb-4 flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3 flex-1">
                      <h3 className="font-semibold text-gray-900">
                        {formatDate(visit.visitDate)}
                      </h3>
                      <div className="h-4 w-px bg-gray-300" />
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-700">{visit.doctor}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{visit.department}</span>
                      </div>
                      <div className="text-xs text-gray-500 ml-auto">
                        {visit.tasks.length} {visit.tasks.length === 1 ? 'task' : 'tasks'} created
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onClinicalSummaryClick?.(visit.visitNumber)}
                      className="gap-2 text-xs h-7 whitespace-nowrap flex-shrink-0"
                      style={{ borderColor: '#13538a', color: '#13538a' }}
                    >
                      <FileBarChart className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Clinical Summary</span>
                      <span className="sm:hidden">Summary</span>
                    </Button>
                  </div>

                  {/* Tasks for this visit */}
                  <div className="space-y-2">
                    {visit.tasks.map((task) => {
                      const Icon = categoryIcons[task.category];
                      const categoryColor = categoryColors[task.category];
                      const statusConfig = getStatusConfig(task.status);
                      const StatusIcon = statusConfig.icon;
                      const isSelected = selectedTaskId === task.id;

                      return (
                        <button
                          key={task.id}
                          onClick={() => handleTaskClick(task)}
                          className="w-full text-left group"
                        >
                          <div 
                            className={`
                              relative bg-white rounded-lg border-2 p-3 transition-all duration-200
                              hover:shadow-md hover:scale-[1.01] active:scale-[0.99]
                              ${isSelected ? 'ring-2 ring-offset-1' : ''}
                            `}
                            style={{ 
                              borderColor: isSelected ? categoryColor : '#e5e7eb',
                              ringColor: isSelected ? categoryColor : undefined
                            }}
                          >
                            {/* Task Content */}
                            <div className="flex items-start gap-2.5">
                              {/* Category Icon */}
                              <div 
                                className="flex-shrink-0 p-1.5 rounded-md mt-0.5"
                                style={{ 
                                  backgroundColor: `${categoryColor}15`,
                                  color: categoryColor
                                }}
                              >
                                <Icon className="w-3.5 h-3.5" />
                              </div>

                              {/* Task Info */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1">
                                    <div className="font-medium text-sm text-gray-900">
                                      {task.category}
                                    </div>
                                  </div>

                                  {/* Status Badge */}
                                  <div 
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs flex-shrink-0"
                                    style={{ 
                                      backgroundColor: statusConfig.bgColor,
                                      color: statusConfig.textColor
                                    }}
                                  >
                                    <StatusIcon className="w-3 h-3" />
                                    <span>{statusConfig.label}</span>
                                  </div>
                                </div>

                                {/* Appointment Details */}
                                {task.appointmentDate && (
                                  <div className="text-xs text-gray-600 mt-1.5 flex items-center gap-3">
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {formatDate(task.appointmentDate)}
                                    </span>
                                    {task.billAmount && (
                                      <span className="font-medium">{task.billAmount}</span>
                                    )}
                                  </div>
                                )}
                              </div>

                              {/* Prescription indicator */}
                              <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                <FileText className="w-3.5 h-3.5 text-gray-400" />
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* End of Timeline */}
        <div className="flex items-center gap-4 pl-0">
          <div className="relative z-10 flex-shrink-0">
            <div 
              className="w-8 h-8 rounded-full border-3 bg-white flex items-center justify-center shadow-md"
              style={{ borderColor: '#e5e7eb', borderWidth: '3px' }}
            >
              <div className="w-3 h-3 rounded-full bg-gray-300" />
            </div>
          </div>
          <div className="text-sm text-gray-500 italic">
            Start of medical history
          </div>
        </div>
      </div>
    </div>
  );
}
