import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ClipboardList, Bed, Scan, TestTube, UserCheck, Calendar, Pill, RotateCcw, IndianRupee, Clock, X, XCircle, CalendarCheck, Trash2, Undo2, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BookingModal } from "@/components/patient/BookingModal";
import { TimelineView } from "@/components/patient/TimelineView";
import { ClinicalSummary } from "./ClinicalSummary";

interface TaskManagerProps {
  onFollowUpClick?: () => void;
  onTimelineTaskClick?: (prescriptionImage: string) => void;
}

interface Task {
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

// All tasks in one list with their current status and visit information
const allTasks: Task[] = [
  // Visit 5 (Most Recent - Oct 1) - Dr. Sarah Johnson - Cardiology
  { id: '1', title: 'Admission Documentation', type: 'ADM', category: 'IP Admission', createdDate: '2025-10-01', status: 'pending', visitNumber: 5, visitDoctor: 'Dr. Sarah Johnson', visitDepartment: 'Cardiology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  { id: '16', title: 'Follow-up Call Required', type: 'FUP', category: 'Follow up', createdDate: '2025-10-01', status: 'pending', visitNumber: 5, visitDoctor: 'Dr. Sarah Johnson', visitDepartment: 'Cardiology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  { id: '17', title: 'Blood Pressure Check', type: 'LAB', category: 'Lab Tests', createdDate: '2025-10-01', status: 'pending', visitNumber: 5, visitDoctor: 'Dr. Sarah Johnson', visitDepartment: 'Cardiology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  
  // Visit 4 (Sept 28-30) - Dr. Michael Chen - Internal Medicine
  { id: '2', title: 'Bed Assignment', type: 'ADM', category: 'IP Admission', createdDate: '2025-09-28', status: 'booked', appointmentDate: '2025-10-05', billAmount: '₹2,000', visitNumber: 4, visitDoctor: 'Dr. Michael Chen', visitDepartment: 'Internal Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  { id: '3', title: 'Chest X-Ray', type: 'RAD', category: 'Radiology', createdDate: '2025-09-30', status: 'pending', visitNumber: 4, visitDoctor: 'Dr. Michael Chen', visitDepartment: 'Internal Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  { id: '9', title: 'Cardiology Consultation', type: 'REF', category: 'Referrals', createdDate: '2025-09-29', status: 'pending', visitNumber: 4, visitDoctor: 'Dr. Michael Chen', visitDepartment: 'Internal Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  
  // Visit 3 (Sept 25-27) - Dr. Priya Sharma - General Surgery
  { id: '4', title: 'USG Abdomen', type: 'RAD', category: 'Radiology', createdDate: '2025-09-25', status: 'booked', appointmentDate: '2025-10-03', billAmount: '₹3,500', visitNumber: 3, visitDoctor: 'Dr. Priya Sharma', visitDepartment: 'General Surgery', prescriptionImage: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=800&h=1000&fit=crop' },
  { id: '12', title: 'Post-Surgery Review', type: 'FUP', category: 'Follow up', createdDate: '2025-09-27', status: 'pending', visitNumber: 3, visitDoctor: 'Dr. Priya Sharma', visitDepartment: 'General Surgery', prescriptionImage: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=800&h=1000&fit=crop' },
  { id: '14', title: 'Prescription Renewal', type: 'MED', category: 'Medication', createdDate: '2025-09-26', status: 'pending', visitNumber: 3, visitDoctor: 'Dr. Priya Sharma', visitDepartment: 'General Surgery', prescriptionImage: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=800&h=1000&fit=crop' },
  
  // Visit 2 (Sept 18-20) - Dr. Robert Williams - Endocrinology
  { id: '5', title: 'CT Scan', type: 'RAD', category: 'Radiology', createdDate: '2025-09-20', status: 'booked', appointmentDate: '2025-10-05', billAmount: '₹5,000', visitNumber: 2, visitDoctor: 'Dr. Robert Williams', visitDepartment: 'Endocrinology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  { id: '7', title: 'Lipid Profile', type: 'LAB', category: 'Lab Tests', createdDate: '2025-09-20', status: 'billed', appointmentDate: '2025-09-28', billAmount: '₹1,200', visitNumber: 2, visitDoctor: 'Dr. Robert Williams', visitDepartment: 'Endocrinology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  { id: '8', title: 'Blood Sugar Test', type: 'LAB', category: 'Lab Tests', createdDate: '2025-09-18', status: 'booked', appointmentDate: '2025-10-03', billAmount: '₹500', visitNumber: 2, visitDoctor: 'Dr. Robert Williams', visitDepartment: 'Endocrinology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  { id: '10', title: 'Endocrinology Referral', type: 'REF', category: 'Referrals', createdDate: '2025-09-18', status: 'declined', visitNumber: 2, visitDoctor: 'Dr. Robert Williams', visitDepartment: 'Endocrinology', prescriptionImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop' },
  
  // Visit 1 (Sept 10-15) - Dr. Anjali Patel - Family Medicine
  { id: '6', title: 'Complete Blood Count', type: 'LAB', category: 'Lab Tests', createdDate: '2025-09-30', status: 'pending', visitNumber: 1, visitDoctor: 'Dr. Anjali Patel', visitDepartment: 'Family Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  { id: '11', title: 'Physiotherapy Session', type: 'REF', category: 'Referrals', createdDate: '2025-09-15', status: 'booked', appointmentDate: '2025-10-02', billAmount: '₹1,200', visitNumber: 1, visitDoctor: 'Dr. Anjali Patel', visitDepartment: 'Family Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  { id: '13', title: 'Medication Review', type: 'FUP', category: 'Follow up', createdDate: '2025-09-15', status: 'pending', visitNumber: 1, visitDoctor: 'Dr. Anjali Patel', visitDepartment: 'Family Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
  { id: '15', title: 'Drug Interaction Check', type: 'MED', category: 'Medication', createdDate: '2025-09-10', status: 'pending', visitNumber: 1, visitDoctor: 'Dr. Anjali Patel', visitDepartment: 'Family Medicine', prescriptionImage: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop' },
];

type SelectionMode = 'none' | 'booking' | 'billed' | 'declined';

interface TaskManagerProps {
  onFollowUpClick?: () => void;
}

export function TaskManager({ onFollowUpClick, onTimelineTaskClick }: TaskManagerProps) {
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [selectionMode, setSelectionMode] = useState<SelectionMode>('none');
  const [activeTab, setActiveTab] = useState<'pending' | 'appointment' | 'all'>('pending');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedVisitForSummary, setSelectedVisitForSummary] = useState<number | null>(null);

  // Get current date for comparisons
  const today = new Date('2025-10-01').toISOString().split('T')[0];

  // Calculate days since creation
  const getDaysSinceCreation = (createdDate: string): number => {
    const created = new Date(createdDate);
    const current = new Date(today);
    const diffTime = current.getTime() - created.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Filter tasks that are NOT billed (active tasks)
  const activeTasks = allTasks.filter(task => task.status !== 'billed');
  
  // Filter and sort tasks based on active tab
  // Pending: Today's bookings > Today's follow-ups > Older pending > New tasks
  // Appointment: Sorted by appointment date (upcoming first)
  const displayedTasks = (() => {
    switch (activeTab) {
      case 'pending': {
        const pendingTasks = activeTasks.filter(task => task.status === 'pending');
        // Sort pending tasks: Today's bookings > Today's follow-ups > Other pending > New tasks
        return pendingTasks.sort((a, b) => {
          const aIsToday = a.createdDate === today;
          const bIsToday = b.createdDate === today;
          const aIsFollowUp = a.category === 'Follow up';
          const bIsFollowUp = b.category === 'Follow up';
          
          // Priority 1: Today's non-follow-up tasks (today's bookings)
          if (aIsToday && !aIsFollowUp && !(bIsToday && !bIsFollowUp)) return -1;
          if (bIsToday && !bIsFollowUp && !(aIsToday && !aIsFollowUp)) return 1;
          
          // Priority 2: Today's follow-up tasks
          if (aIsToday && aIsFollowUp && !(bIsToday && bIsFollowUp)) return -1;
          if (bIsToday && bIsFollowUp && !(aIsToday && bIsFollowUp)) return 1;
          
          // Priority 3: Other pending tasks (older first)
          if (!aIsToday && !bIsToday) {
            return new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime();
          }
          
          // Default: maintain original order
          return 0;
        });
      }
      case 'appointment': {
        // Show booked tasks sorted by appointment date (upcoming first)
        const bookedTasks = activeTasks.filter(task => task.status === 'booked');
        return bookedTasks.sort((a, b) => {
          if (!a.appointmentDate) return 1;
          if (!b.appointmentDate) return -1;
          return new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime();
        });
      }
      case 'all':
        return allTasks; // Show ALL tasks including billed for timeline
      default:
        return activeTasks;
    }
  })();
  
  // Count pending and appointment tasks
  const pendingCount = activeTasks.filter(task => task.status === 'pending').length;
  const appointmentCount = activeTasks.filter(task => task.status === 'booked').length;

  // Get selectable tasks based on mode (from currently displayed tasks)
  const getSelectableTasks = (): Task[] => {
    switch (selectionMode) {
      case 'booking':
        // Can select all displayed tasks (pending or booked for rescheduling)
        return displayedTasks.filter(task => task.status === 'pending' || task.status === 'booked');
      case 'billed':
        // Can select all displayed tasks to mark as billed (pending, booked, or declined)
        return displayedTasks;
      case 'declined':
        // Can select all displayed tasks
        return displayedTasks;
      default:
        return [];
    }
  };

  const selectableTasks = getSelectableTasks();
  const selectableTaskIds = new Set(selectableTasks.map(t => t.id));

  // Check if selected tasks include any booked appointments (for reschedule vs book)
  const hasBookedTasksSelected = selectedTasks.some(id => {
    const task = allTasks.find(t => t.id === id);
    return task?.status === 'booked';
  });

  // Group tasks by category (using displayed tasks based on active tab)
  // displayedTasks are already sorted, so we preserve that order when grouping
  const groupedTasks = displayedTasks.reduce((acc, task) => {
    if (!acc[task.category]) {
      acc[task.category] = [];
    }
    acc[task.category].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  // Sort categories based on active tab
  const sortedCategories = (() => {
    const categories = Object.keys(groupedTasks);
    
    if (activeTab === 'pending') {
      // For pending tab: Sort categories by priority (today's tasks first)
      return categories.sort((catA, catB) => {
        const tasksA = groupedTasks[catA];
        const tasksB = groupedTasks[catB];
        
        // Get priority for each category based on its tasks
        const getPriority = (tasks: Task[]) => {
          const hasTodayNonFollowUp = tasks.some(t => t.createdDate === today && t.category !== 'Follow up');
          const hasTodayFollowUp = tasks.some(t => t.createdDate === today && t.category === 'Follow up');
          const hasOlderTasks = tasks.some(t => t.createdDate !== today);
          
          if (hasTodayNonFollowUp) return 1; // Highest priority
          if (hasTodayFollowUp) return 2; // Second priority
          if (hasOlderTasks) return 3; // Third priority
          return 4; // Default
        };
        
        return getPriority(tasksA) - getPriority(tasksB);
      });
    } else if (activeTab === 'appointment') {
      // For appointment tab: Sort categories by earliest appointment date
      return categories.sort((catA, catB) => {
        const tasksA = groupedTasks[catA];
        const tasksB = groupedTasks[catB];
        
        // Get earliest appointment date for each category
        const getEarliestDate = (tasks: Task[]) => {
          const dates = tasks
            .map(t => t.appointmentDate)
            .filter(d => d !== undefined)
            .map(d => new Date(d!).getTime());
          return dates.length > 0 ? Math.min(...dates) : Infinity;
        };
        
        return getEarliestDate(tasksA) - getEarliestDate(tasksB);
      });
    }
    
    return categories;
  })();

  // Category icons mapping
  const categoryIcons: Record<string, any> = {
    'IP Admission': Bed,
    'Radiology': Scan,
    'Lab Tests': TestTube,
    'Referrals': UserCheck,
    'Follow up': Calendar,
    'Medication': Pill,
  };

  // Category border colors for visual differentiation
  const categoryBorderColors: Record<string, string> = {
    'IP Admission': '#3f51b5',    // Indigo (matches theme)
    'Radiology': '#13538a',        // Blue (primary theme)
    'Lab Tests': '#10b981',        // Emerald
    'Referrals': '#f59e0b',        // Amber
    'Follow up': '#8b5cf6',        // Purple
    'Medication': '#ec4899'        // Pink
  };

  // Handle task selection
  const handleTaskSelect = (taskId: string) => {
    if (!selectableTaskIds.has(taskId)) return; // Don't allow selecting non-selectable tasks
    
    setSelectedTasks(prev =>
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  // Handle select all toggle
  const handleSelectAllToggle = () => {
    if (selectAll) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(selectableTasks.map(t => t.id));
    }
    setSelectAll(!selectAll);
  };

  // Handle category select toggle
  const handleCategorySelectToggle = (categoryTasks: Task[]) => {
    const categorySelectableTaskIds = categoryTasks
      .filter(task => selectableTaskIds.has(task.id))
      .map(task => task.id);
    
    const allCategoryTasksSelected = categorySelectableTaskIds.every(id => 
      selectedTasks.includes(id)
    );

    if (allCategoryTasksSelected) {
      // Deselect all category tasks
      setSelectedTasks(prev => prev.filter(id => !categorySelectableTaskIds.includes(id)));
    } else {
      // Select all category tasks
      const newSelections = [...selectedTasks];
      categorySelectableTaskIds.forEach(id => {
        if (!newSelections.includes(id)) {
          newSelections.push(id);
        }
      });
      setSelectedTasks(newSelections);
    }
  };

  // Check if all tasks in a category are selected
  const areCategoryTasksSelected = (categoryTasks: Task[]) => {
    const categorySelectableTaskIds = categoryTasks
      .filter(task => selectableTaskIds.has(task.id))
      .map(task => task.id);
    
    if (categorySelectableTaskIds.length === 0) return false;
    
    return categorySelectableTaskIds.every(id => selectedTasks.includes(id));
  };

  // Check if some (but not all) tasks in a category are selected
  const areSomeCategoryTasksSelected = (categoryTasks: Task[]) => {
    const categorySelectableTaskIds = categoryTasks
      .filter(task => selectableTaskIds.has(task.id))
      .map(task => task.id);
    
    if (categorySelectableTaskIds.length === 0) return false;
    
    const selectedCount = categorySelectableTaskIds.filter(id => 
      selectedTasks.includes(id)
    ).length;
    
    return selectedCount > 0 && selectedCount < categorySelectableTaskIds.length;
  };

  // Enter selection mode
  const enterSelectionMode = (mode: SelectionMode) => {
    setSelectionMode(mode);
    setSelectedTasks([]);
    setSelectAll(false);
  };

  // Exit selection mode
  const exitSelectionMode = () => {
    setSelectionMode('none');
    setSelectedTasks([]);
    setSelectAll(false);
  };

  // Handle Follow Up (patient-level action - no selection needed)
  const handleFollowUp = () => {
    onFollowUpClick?.();
  };

  // Handle action confirmation
  const handleConfirmAction = () => {
    switch (selectionMode) {
      case 'booking':
        // Open booking modal instead of directly confirming
        setIsBookingModalOpen(true);
        break;
      case 'billed':
        console.log('Marking as billed:', selectedTasks);
        toast.success(`${selectedTasks.length} task(s) marked as billed`);
        exitSelectionMode();
        break;
      case 'declined':
        console.log('Declining tasks:', selectedTasks);
        toast.success(`${selectedTasks.length} task(s) declined`);
        exitSelectionMode();
        break;
    }
  };

  // Handle booking modal close
  const handleBookingModalClose = () => {
    setIsBookingModalOpen(false);
    exitSelectionMode();
  };

  // Get priority badge color based on status and days
  const getPriorityInfo = (task: Task) => {
    const days = getDaysSinceCreation(task.createdDate);
    
    // Status-based coloring
    if (task.status === 'declined') {
      return { color: 'bg-gray-100 text-gray-700 border-gray-200', label: 'Declined' };
    }
    
    if (task.status === 'booked' && task.appointmentDate) {
      const apptDate = new Date(task.appointmentDate);
      const currentDate = new Date(today);
      const daysUntilAppt = Math.ceil((apptDate.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilAppt <= 2) {
        return { color: 'bg-red-100 text-red-700 border-red-200', label: 'Urgent' };
      } else if (daysUntilAppt <= 5) {
        return { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'Soon' };
      }
      return { color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Scheduled' };
    }
    
    // Pending tasks - age-based (overdue and pending are treated the same)
    if (days >= 7) {
      return { color: 'bg-red-100 text-red-700 border-red-200', label: 'Pending' };
    } else if (days >= 3) {
      return { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'Pending' };
    }
    return { color: 'bg-green-100 text-green-700 border-green-200', label: 'New' };
  };

  const inSelectionMode = selectionMode !== 'none';

  return (
    <>
    <Card className="h-full flex flex-col shadow-sm overflow-hidden gap-0">
      <CardHeader className="border-b py-1.5 md:py-2 px-2 md:px-4 flex-shrink-0" style={{ backgroundColor: '#f8fafc' }}>
        {/* Two Row Layout for better space management */}
        <div className="space-y-1">
          {/* Row 1: Icon and Title */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded shadow-sm flex-shrink-0" style={{ backgroundColor: '#13538a' }}>
                <ClipboardList className="w-3 h-3 text-white" />
              </div>
              <CardTitle className="text-sm font-bold text-gray-900 whitespace-nowrap">
                Task Management
              </CardTitle>
            </div>
            
            {/* Action Buttons on same row as title (Desktop XL+ only, hidden on 'all' tab) */}
            {activeTab !== 'all' && (
              <div className="hidden xl:flex items-center gap-1.5 flex-shrink-0">
              {inSelectionMode ? (
              /* Selection Mode: Show selected count and confirm button */
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 hover:bg-red-100 hover:scale-110 transition-all duration-200 rounded-full border-2 border-transparent hover:border-red-300"
                  onClick={exitSelectionMode}
                >
                  <X className="h-3.5 w-3.5 text-red-600 hover:text-red-800" />
                </Button>
                <span className="text-xs font-medium text-gray-900">
                  {selectedTasks.length} selected
                </span>
                
                {selectionMode === 'booking' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    {hasBookedTasksSelected ? (
                      <>
                        <RotateCcw className="w-3 h-3" />
                        <span>Reschedule</span>
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="w-3 h-3" />
                        <span>Book</span>
                      </>
                    )}
                  </button>
                )}
                
                {selectionMode === 'billed' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    <IndianRupee className="w-3 h-3" />
                    <span>Mark Billed</span>
                  </button>
                )}
                
                {selectionMode === 'declined' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    <XCircle className="w-3 h-3" />
                    <span>Decline</span>
                  </button>
                )}
              </div>
            ) : (
              /* Normal Mode: Show 4 action buttons - Reordered: Billed, Booking, Follow Up, Declined */
              <>
                <button 
                  onClick={() => enterSelectionMode('billed')}
                  className="flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                  style={{ 
                    borderColor: '#10b981',
                    color: '#059669',
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <IndianRupee className="w-3 h-3" />
                  <span>Billed</span>
                </button>
                
                <button 
                  onClick={() => enterSelectionMode('booking')}
                  className="flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                  style={{ 
                    borderColor: '#13538a',
                    color: '#0d3f6b',
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <CalendarCheck className="w-3 h-3" />
                  <span>Booking</span>
                </button>
                
                <button 
                  onClick={handleFollowUp}
                  className="flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                  style={{ 
                    borderColor: '#8b5cf6',
                    color: '#6d28d9',
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <Clock className="w-3 h-3" />
                  <span>Follow Up</span>
                </button>
                
                <button 
                  onClick={() => enterSelectionMode('declined')}
                  className="flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                  style={{ 
                    borderColor: '#dc2626',
                    color: '#b91c1c',
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <XCircle className="w-3 h-3" />
                  <span>Declined</span>
                </button>
              </>
            )}
              </div>
            )}
          </div>
          
          {/* Row 2: Tabs - Full width on desktop */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <Tabs 
              value={activeTab} 
              onValueChange={(value) => {
                setActiveTab(value as 'pending' | 'appointment' | 'all');
                exitSelectionMode();
              }}
              className="flex-1"
            >
              <TabsList className="h-7 p-[2px] inline-flex w-auto">
                <TabsTrigger 
                  value="pending" 
                  className="text-xs h-full px-2.5 data-[state=active]:bg-[#13538a] data-[state=active]:text-white font-medium whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Pending</span>
                  <span className="sm:hidden">Pend.</span>
                  <span className={`ml-1 text-[10px] px-1 py-0.5 rounded ${activeTab === 'pending' ? 'bg-white text-[#13538a]' : 'bg-gray-200 text-gray-700'}`}>
                    {pendingCount}
                  </span>
                </TabsTrigger>
                <TabsTrigger 
                  value="appointment" 
                  className="text-xs h-full px-2.5 data-[state=active]:bg-[#13538a] data-[state=active]:text-white font-medium whitespace-nowrap"
                >
                  <span className="hidden sm:inline">Appointment</span>
                  <span className="sm:hidden">Appt.</span>
                  <span className={`ml-1 text-[10px] px-1 py-0.5 rounded ${activeTab === 'appointment' ? 'bg-white text-[#13538a]' : 'bg-gray-200 text-gray-700'}`}>
                    {appointmentCount}
                  </span>
                </TabsTrigger>
                <TabsTrigger 
                  value="all" 
                  className="text-xs h-full px-2.5 data-[state=active]:bg-[#13538a] data-[state=active]:text-white font-medium whitespace-nowrap"
                >
                  <span>All</span>
                  <span className={`ml-1 text-[10px] px-1 py-0.5 rounded ${activeTab === 'all' ? 'bg-white text-[#13538a]' : 'bg-gray-200 text-gray-700'}`}>
                    {allTasks.length}
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden gap-0">
        {/* Action Header - Desktop (hidden on XL+ where buttons are in header, and hidden on 'all' tab) */}
        {activeTab !== 'all' && (
          <div className="hidden md:block xl:hidden border-b px-4 py-2 flex-shrink-0" style={{ backgroundColor: '#f8f9fa' }}>
          {inSelectionMode ? (
            /* Selection Mode: Show selected count and confirm/cancel */
            <div className="flex items-center justify-between">
              {/* Left: Selected count with close */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 hover:bg-red-100 hover:scale-110 transition-all duration-200 rounded-full border-2 border-transparent hover:border-red-300"
                  onClick={exitSelectionMode}
                >
                  <X className="h-4 w-4 text-red-600 hover:text-red-800" />
                </Button>
                <span className="text-sm font-medium text-gray-900">
                  {selectedTasks.length} selected
                </span>
              </div>

              {/* Right: Confirm action button */}
              <div className="flex items-center gap-2">
                {selectionMode === 'booking' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    {hasBookedTasksSelected ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reschedule</span>
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>Book Appointment</span>
                      </>
                    )}
                  </button>
                )}
                
                {selectionMode === 'billed' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    <IndianRupee className="w-3.5 h-3.5" />
                    <span>Mark Billed</span>
                  </button>
                )}
                
                {selectionMode === 'declined' && (
                  <button 
                    onClick={handleConfirmAction}
                    disabled={selectedTasks.length === 0}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed" 
                    style={{ 
                      background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                    }}
                    onMouseEnter={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                    }}
                    onMouseDown={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                      }
                    }}
                    onMouseUp={(e) => {
                      if (!e.currentTarget.disabled) {
                        e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                        e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                      }
                    }}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Decline</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Normal Mode: Show 4 action buttons */
            <div className="flex items-center justify-between">
              {/* Left: Select all (hidden when not in selection mode) */}
              <div className="text-sm text-gray-600">
                Select an action to manage tasks
              </div>

              {/* Right: 4 Action Buttons - Reordered: Billed, Booking, Follow Up, Declined */}
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={() => enterSelectionMode('billed')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                  style={{ 
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>Booking</span>
                </button>
                
                <button 
                  onClick={() => enterSelectionMode('billed')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700" 
                  style={{ 
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Billed</span>
                </button>
                
                <button 
                  onClick={handleFollowUp}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700" 
                  style={{ 
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Follow Up</span>
                </button>
                
                <button 
                  onClick={() => enterSelectionMode('declined')}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700" 
                  style={{ 
                    background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)';
                  }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.boxShadow = 'inset 0 2px 4px rgba(0, 0, 0, 0.15)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #d1d5db 0%, #e5e7eb 100%)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)';
                    e.currentTarget.style.background = 'linear-gradient(180deg, #e5e7eb 0%, #d1d5db 100%)';
                  }}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Declined</span>
                </button>
              </div>
            </div>
          )}
          </div>
        )}

        {/* Action Header - Mobile (hidden on 'all' tab) */}
        {activeTab !== 'all' && (
          <div className="md:hidden border-t px-4 py-2.5 flex-shrink-0 bg-white" style={{ backgroundColor: '#f8f9fa' }}>
          {inSelectionMode ? (
            /* Selection Mode */
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 hover:bg-red-100 hover:scale-110 transition-all duration-200 rounded-full border-2 border-transparent hover:border-red-300"
                    onClick={exitSelectionMode}
                  >
                    <X className="h-4 w-4 text-red-600 hover:text-red-800" />
                  </Button>
                  <span className="text-sm font-medium text-gray-900">
                    {selectedTasks.length} selected
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {selectionMode === 'booking' && (
                    <button 
                      onClick={handleConfirmAction}
                      disabled={selectedTasks.length === 0}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50" 
                      style={{ 
                        background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      {hasBookedTasksSelected ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Resched</span>
                        </>
                      ) : (
                        <>
                          <CalendarCheck className="w-3.5 h-3.5" />
                          <span>Book</span>
                        </>
                      )}
                    </button>
                  )}
                  
                  {selectionMode === 'billed' && (
                    <button 
                      onClick={handleConfirmAction}
                      disabled={selectedTasks.length === 0}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50" 
                      style={{ 
                        background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      <IndianRupee className="w-3.5 h-3.5" />
                      <span>Billed</span>
                    </button>
                  )}
                  
                  {selectionMode === 'declined' && (
                    <button 
                      onClick={handleConfirmAction}
                      disabled={selectedTasks.length === 0}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all duration-150 border border-gray-300 text-xs font-medium text-gray-700 disabled:opacity-50" 
                      style={{ 
                        background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Normal Mode: 4 buttons in 2x2 grid - Reordered: Billed, Booking, Follow Up, Declined */
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => enterSelectionMode('billed')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                style={{ 
                  borderColor: '#10b981',
                  color: '#059669',
                  background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                }}
              >
                <IndianRupee className="w-3.5 h-3.5" />
                <span>Billed</span>
              </button>
              
              <button 
                onClick={() => enterSelectionMode('booking')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                style={{ 
                  borderColor: '#13538a',
                  color: '#0d3f6b',
                  background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                }}
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Booking</span>
              </button>
              
              <button 
                onClick={handleFollowUp}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                style={{ 
                  borderColor: '#8b5cf6',
                  color: '#6d28d9',
                  background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                }}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Follow Up</span>
              </button>
              
              <button 
                onClick={() => enterSelectionMode('declined')}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md transition-all duration-150 border-2 text-xs font-medium" 
                style={{ 
                  borderColor: '#dc2626',
                  color: '#b91c1c',
                  background: 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)',
                  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                }}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Declined</span>
              </button>
            </div>
          )}
          </div>
        )}

        {/* Select All Row (only visible in selection mode) */}
        {inSelectionMode && (
          <div className="border-b px-4 py-2 bg-gray-50 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all"
                checked={selectAll}
                onCheckedChange={handleSelectAllToggle}
                className="rounded border-gray-400"
              />
              <label
                htmlFor="select-all"
                className="text-sm text-gray-700 cursor-pointer select-none"
              >
                Select All ({selectableTasks.length} {selectionMode === 'billed' ? 'booked' : 'available'})
              </label>
            </div>
          </div>
        )}

        {/* Tasks List - Only this section scrolls */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
          {activeTab === 'all' ? (
            selectedVisitForSummary !== null ? (
              /* Clinical Summary View - Scrollable */
              <div className="p-4">
                <ClinicalSummary 
                  visitNumber={selectedVisitForSummary}
                  onBack={() => setSelectedVisitForSummary(null)} 
                />
              </div>
            ) : (
              /* Timeline View for "All" tab */
              <TimelineView 
                tasks={allTasks}
                onTaskClick={(task) => {
                  if (task.prescriptionImage && onTimelineTaskClick) {
                    onTimelineTaskClick(task.prescriptionImage);
                    toast.success('Prescription loaded');
                  }
                }}
                onClinicalSummaryClick={(visitNumber) => setSelectedVisitForSummary(visitNumber)}
              />
            )
          ) : (
            /* Accordion View for "Pending" and "Appointment" tabs */
            <div className="p-4 space-y-3">
              <Accordion type="multiple" defaultValue={sortedCategories} className="space-y-2">
              {sortedCategories.map((category) => {
                const categoryTasks = groupedTasks[category];
                const Icon = categoryIcons[category];
                const isCategorySelected = areCategoryTasksSelected(categoryTasks);
                const isCategoryIndeterminate = areSomeCategoryTasksSelected(categoryTasks);
                const categoryHasSelectableTasks = categoryTasks.some(task => selectableTaskIds.has(task.id));
                
                return (
                  <AccordionItem key={category} value={category} className="border rounded-lg shadow-sm bg-white overflow-hidden">
                    <AccordionTrigger className="px-3 py-2.5 hover:no-underline rounded-t-lg transition-colors" style={{ backgroundColor: '#f8fafc' }}>
                      <div className="flex items-center justify-between w-full pr-2">
                        <div className="flex items-center gap-2">
                          {/* Category Checkbox (only visible in selection mode) */}
                          {inSelectionMode && categoryHasSelectableTasks && (
                            <div 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCategorySelectToggle(categoryTasks);
                              }}
                              className="flex items-center"
                            >
                              <Checkbox
                                checked={isCategorySelected}
                                className={`rounded border-gray-400 ${isCategoryIndeterminate ? 'data-[state=checked]:bg-[#13538a]' : ''}`}
                                style={{
                                  borderColor: isCategorySelected || isCategoryIndeterminate ? '#13538a' : undefined,
                                  backgroundColor: isCategoryIndeterminate && !isCategorySelected ? '#13538a' : undefined,
                                }}
                                onClick={(e) => e.stopPropagation()}
                              >
                                {isCategoryIndeterminate && !isCategorySelected && (
                                  <div className="w-2 h-0.5 bg-white rounded-full" />
                                )}
                              </Checkbox>
                            </div>
                          )}
                          
                          {Icon && <Icon className="w-4 h-4" style={{ color: '#13538a' }} />}
                          <span className="text-sm font-medium text-gray-900">{category}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs px-2 py-0.5" style={{ backgroundColor: '#e3f2fd', color: '#13538a' }}>
                          {categoryTasks.length}
                        </Badge>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pb-2 pt-2 bg-white">
                      <div className="space-y-1.5">
                        {categoryTasks.map((task) => {
                          const priorityInfo = getPriorityInfo(task);
                          const daysAgo = getDaysSinceCreation(task.createdDate);
                          const isSelectable = selectableTaskIds.has(task.id);
                          const isSelected = selectedTasks.includes(task.id);
                          
                          return (
                            <div
                              key={task.id}
                              className={`p-2.5 rounded-lg border border-l-[4px] transition-all duration-200 ${
                                inSelectionMode ? (isSelectable ? 'cursor-pointer hover:shadow-md' : 'opacity-50 cursor-not-allowed') : ''
                              } ${
                                isSelected
                                  ? 'border-2 shadow-md'
                                  : 'hover:border-gray-300'
                              }`}
                              style={{
                                borderColor: isSelected ? '#13538a' : '#e5e7eb',
                                borderLeftColor: categoryBorderColors[task.category] || '#13538a',
                                backgroundColor: isSelected ? '#f0f7ff' : 'white'
                              }}
                              onClick={() => inSelectionMode && handleTaskSelect(task.id)}
                            >
                              <div className="flex items-start gap-2">
                                {inSelectionMode && (
                                  <Checkbox
                                    checked={isSelected}
                                    disabled={!isSelectable}
                                    onCheckedChange={() => handleTaskSelect(task.id)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="mt-0.5"
                                    style={{
                                      borderColor: isSelected ? '#13538a' : undefined
                                    }}
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <h4 className="text-sm font-medium text-gray-900 truncate">{task.title}</h4>
                                    <div className="flex items-center gap-1.5">
                                      <Badge className={`text-xs px-2 py-0 border ${priorityInfo.color} whitespace-nowrap`}>
                                        {priorityInfo.label}
                                      </Badge>
                                      
                                      {/* Action Icons - Only show when NOT in selection mode */}
                                      {!inSelectionMode && (
                                        <div className="flex items-center gap-0.5 md:gap-1" onClick={(e) => e.stopPropagation()}>
                                          {/* Revert Icon */}
                                          <button
                                            className="p-1 md:p-1.5 hover:bg-blue-50 active:bg-blue-100 rounded transition-all duration-200 group hover:scale-110"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              toast.success(`${task.title} reverted`);
                                            }}
                                            title="Revert task"
                                          >
                                            <Undo2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-blue-600 group-hover:text-blue-700" />
                                          </button>
                                          
                                          {/* Delete Icon */}
                                          <button
                                            className="p-1 md:p-1.5 hover:bg-red-50 active:bg-red-100 rounded transition-all duration-200 group hover:scale-110"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              toast.success(`${task.title} deleted`);
                                            }}
                                            title="Delete task"
                                          >
                                            <Trash2 className="w-3.5 h-3.5 md:w-4 md:h-4 text-red-600 group-hover:text-red-700" />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                      {task.status === 'booked' && task.appointmentDate && (
                                        <span className="text-gray-600">Appt: {task.appointmentDate}</span>
                                      )}
                                      {!task.appointmentDate && (
                                        <span className="text-gray-500">Created: {daysAgo}d ago</span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {task.billAmount && task.status === 'booked' && (
                                        <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded font-medium text-[10px]">
                                          {task.billAmount}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </div>
          )}
        </div>
      </CardContent>
    </Card>

    {/* Booking Modal */}
    <BookingModal 
      isOpen={isBookingModalOpen}
      onClose={handleBookingModalClose}
      isRescheduling={hasBookedTasksSelected}
      selectedTasksCount={selectedTasks.length}
    />
    </>
  );
}
