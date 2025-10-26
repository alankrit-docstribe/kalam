import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Clock, 
  Phone,
  CheckCircle, 
  X,
  ChevronDown
} from "lucide-react";
import { useState, useEffect } from "react";

interface CallHistoryEntry {
  id: string;
  type: 'call' | 'symptom-check';
  timestamp: Date;
  patientName: string;
  status: 'booking' | 'completed' | 'follow-up' | 'pending' | 'cancelled';
  subStatus?: string;
  category: 'IP Admission' | 'Radiology' | 'Lab Tests' | 'Referrals' | 'Follow up' | 'Medication';
  content: string;
  symptoms?: string[]; // For symptom-check type
  comments?: string; // For symptom-check type
  availableTasks?: string[];
  selectedTask?: string;
}

interface CallHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Mock call history data
const mockCallHistory: CallHistoryEntry[] = [
  {
    id: "hist-001",
    type: "call",
    timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    patientName: "Kshitiz Srivastava",
    status: "completed",
    subStatus: "Answered",
    category: "Referrals",
    content: "Discussed cardiac catheterization results and follow-up care plan with patient",
    availableTasks: ["Cardiology Consultation", "ECG Test", "Blood Pressure Monitoring"],
    selectedTask: "Cardiology Consultation"
  },
  {
    id: "hist-002",
    type: "symptom-check",
    timestamp: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
    patientName: "Kshitiz Srivastava",
    status: "completed",
    category: "Medication",
    content: "Patient Assessment - Medication Review",
    symptoms: [
      "Chest pain - moderate intensity",
      "Shortness of breath during activity",
      "Mild dizziness in the morning",
      "Fatigue throughout the day"
    ],
    comments: "Patient reports improvement in chest pain after medication adjustment. Continuing current regimen with monitoring.",
    availableTasks: ["Prescription Renewal", "Drug Interaction Check", "Medication Review"],
    selectedTask: "Prescription Renewal"
  },
  {
    id: "hist-003",
    type: "call",
    timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
    patientName: "Kshitiz Srivastava",
    status: "completed",
    subStatus: "Answered",
    category: "Lab Tests",
    content: "Consulted about drug interactions and requested lab work",
    availableTasks: ["Complete Blood Count", "Lipid Profile", "Blood Sugar Test"],
    selectedTask: "Complete Blood Count"
  },
  {
    id: "hist-004",
    type: "symptom-check",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    patientName: "Kshitiz Srivastava",
    status: "booking",
    category: "Radiology",
    content: "Initial Assessment - Imaging Required",
    symptoms: [
      "Persistent abdominal pain",
      "Nausea after meals",
      "Loss of appetite"
    ],
    comments: "Symptoms suggest need for imaging. Scheduling X-ray to rule out any complications.",
    availableTasks: ["Chest X-Ray", "USG Abdomen", "CT Scan"],
    selectedTask: "Chest X-Ray"
  },
  {
    id: "hist-005",
    type: "call",
    timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000), // 2.5 hours ago
    patientName: "Kshitiz Srivastava",
    status: "follow-up",
    subStatus: "No Answer",
    category: "Follow up",
    content: "Attempted follow-up call regarding post-surgery recovery",
    availableTasks: ["Post-Surgery Review", "Medication Review", "Wound Care Check"],
    selectedTask: "Post-Surgery Review"
  },
  {
    id: "hist-006",
    type: "symptom-check",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    patientName: "Kshitiz Srivastava",
    status: "pending",
    category: "IP Admission",
    content: "Pre-Admission Evaluation",
    symptoms: [
      "Severe chest pain - 8/10 intensity",
      "Difficulty breathing at rest",
      "Rapid heartbeat",
      "Cold sweats"
    ],
    comments: "Patient requires immediate admission for cardiac monitoring. Emergency protocol initiated.",
    availableTasks: ["Admission Documentation", "Bed Assignment", "Pre-admission Tests"],
    selectedTask: "Admission Documentation"
  },
  {
    id: "hist-007",
    type: "call",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    patientName: "Kshitiz Srivastava",
    status: "booking",
    subStatus: "Answered",
    category: "Referrals",
    content: "Scheduled follow-up appointment with cardiology department",
    availableTasks: ["Cardiology Consultation", "Physiotherapy Session", "Endocrinology Referral"],
    selectedTask: "Cardiology Consultation"
  },
  {
    id: "hist-008",
    type: "symptom-check",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    patientName: "Kshitiz Srivastava",
    status: "completed",
    category: "Lab Tests",
    content: "Post-Treatment Follow-up Assessment",
    symptoms: [
      "No chest pain reported",
      "Normal breathing pattern",
      "Energy levels improved"
    ],
    comments: "Lab results show positive response to treatment. Vital signs within normal range. Patient stable and responding well.",
    availableTasks: ["Complete Blood Count", "Lipid Profile", "Blood Sugar Test"],
    selectedTask: "Lipid Profile"
  }
];

const statusConfig = {
  'booking': { 
    color: "#3f51b5", // Theme color
    label: "Booking"
  },
  'completed': { 
    color: "#10b981", // Green
    label: "Completed"
  },
  'follow-up': { 
    color: "#13538a", // Theme color
    label: "Follow Up"
  },
  'pending': { 
    color: "#f59e0b", // Amber
    label: "Pending"
  },
  'cancelled': { 
    color: "#ef4444", // Red
    label: "Cancelled"
  }
};

const categoryConfig = {
  'IP Admission': { color: '#3f51b5', label: 'IP Admission' },
  'Radiology': { color: '#13538a', label: 'Radiology' },
  'Lab Tests': { color: '#10b981', label: 'Lab Tests' },
  'Referrals': { color: '#f59e0b', label: 'Referrals' },
  'Follow up': { color: '#8b5cf6', label: 'Follow up' },
  'Medication': { color: '#ec4899', label: 'Medication' }
};

function formatTimestamp(date: Date): string {
  const now = new Date();
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
  
  if (diffInHours < 1) {
    const minutes = Math.floor(diffInHours * 60);
    return `${minutes}m ago`;
  } else if (diffInHours < 24) {
    return `${Math.floor(diffInHours)}h ago`;
  } else {
    return date.toLocaleDateString();
  }
}

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m`;
}

function CallHistoryEntry({ entry, isMobile }: { entry: CallHistoryEntry; isMobile?: boolean }) {
  const statusStyle = statusConfig[entry.status];
  const categoryStyle = categoryConfig[entry.category];
  const [selectedTask, setSelectedTask] = useState(entry.selectedTask || '');

  return (
    <div className={`${isMobile ? 'p-3' : 'p-4'} rounded-lg bg-white border border-gray-200 shadow-sm`}>
      {/* Header: Status and timestamp */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Badge */}
          <Badge 
            className="text-xs px-2 py-0.5 text-white"
            style={{ backgroundColor: statusStyle.color }}
          >
            {statusStyle.label}
          </Badge>
          
          {/* Sub-status (if available) - for calls */}
          {entry.subStatus && (
            <span className="text-xs text-gray-600">
              {entry.subStatus}
            </span>
          )}
        </div>
        
        {/* Timestamp */}
        <span className="text-xs text-gray-500 whitespace-nowrap">
          {formatTimestamp(entry.timestamp)}
        </span>
      </div>
      
      {/* Patient Name and Category */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`${isMobile ? 'text-sm' : 'text-sm'} font-medium text-gray-900`}>
          {entry.patientName}
        </span>
        
        {/* Category Badge */}
        <Badge 
          className="text-xs px-2 py-0.5 text-white"
          style={{ backgroundColor: categoryStyle.color }}
        >
          {categoryStyle.label}
        </Badge>
      </div>
      
      {/* Content */}
      <p className={`${isMobile ? 'text-sm' : 'text-sm'} text-gray-700 leading-relaxed mb-3`}>
        {entry.content}
      </p>
      
      {/* Symptoms List (for symptom-check type) */}
      {entry.type === 'symptom-check' && entry.symptoms && entry.symptoms.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Symptoms Discussed:</h4>
          <ul className="space-y-1.5">
            {entry.symptoms.map((symptom, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-gray-400 mt-0.5">•</span>
                <span>{symptom}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      
      {/* Comments (for symptom-check type) */}
      {entry.type === 'symptom-check' && entry.comments && (
        <div className="mb-3 p-3 bg-gray-50 rounded-md border border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Comments:</h4>
          <p className="text-sm text-gray-700 leading-relaxed">{entry.comments}</p>
        </div>
      )}
      
      {/* Task Dropdown */}
      {entry.availableTasks && entry.availableTasks.length > 0 && (
        <div className="mt-3">
          <Select value={selectedTask} onValueChange={setSelectedTask}>
            <SelectTrigger className="w-full h-9 text-sm">
              <SelectValue placeholder="Select related task..." />
            </SelectTrigger>
            <SelectContent>
              {entry.availableTasks.map((task) => (
                <SelectItem key={task} value={task} className="text-sm">
                  {task}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

function TimelineView({ entries, isMobile }: { entries: CallHistoryEntry[]; isMobile?: boolean }) {
  return (
    <div className="space-y-4">
      {entries.map((entry, index) => (
        <div key={entry.id} className="relative">
          <CallHistoryEntry entry={entry} isMobile={isMobile} />
          {index < entries.length - 1 && (
            <div className="flex justify-center my-4">
              <div className="w-12 h-px bg-gray-200"></div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function CallHistoryContent({ isMobile }: { isMobile?: boolean }) {
  const [activeTab, setActiveTab] = useState("calls");
  
  const callEntries = mockCallHistory.filter(entry => 
    entry.type === 'call'
  );
  
  const symptomCheckEntries = mockCallHistory.filter(entry => 
    entry.type === 'symptom-check'
  );

  return (
    <>
      <div className={`${isMobile ? 'px-4' : 'px-6'} pb-4 border-b shrink-0`}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="calls" className="text-sm">
              Calls ({callEntries.length})
            </TabsTrigger>
            <TabsTrigger value="symptom-check" className="text-sm">
              Symptom Check ({symptomCheckEntries.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <div className={`${isMobile ? 'px-4 py-4' : 'px-6 py-6'}`}>
            {activeTab === "calls" && (
              <TimelineView entries={callEntries} isMobile={isMobile} />
            )}
            {activeTab === "symptom-check" && (
              <TimelineView entries={symptomCheckEntries} isMobile={isMobile} />
            )}
          </div>
        </ScrollArea>
      </div>
      
      {/* Footer Statistics */}
      <div className={`border-t bg-gray-50 ${isMobile ? 'p-3' : 'p-4'} shrink-0`}>
        <div className={`${isMobile ? 'space-y-3' : 'flex items-center justify-between'} text-sm text-gray-600`}>
          <div className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-4 flex-wrap`}>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>Calls: {callEntries.length}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>Symptom Checks: {symptomCheckEntries.length}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>Total: {mockCallHistory.length}</span>
            </div>
          </div>
          <div className={`${isMobile ? 'text-center text-xs' : 'text-xs'} text-gray-500`}>
            Last 24 hours of patient activity
          </div>
        </div>
      </div>
    </>
  );
}

export function CallHistoryModal({ isOpen, onClose }: CallHistoryModalProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return (
      <Sheet open={isOpen} onOpenChange={onClose}>
        <SheetContent 
          side="bottom" 
          className="h-[95vh] p-0 flex flex-col rounded-t-lg"
        >
          <SheetHeader className="p-4 pb-3 border-b shrink-0">
            <div className="flex items-center justify-between">
              <SheetTitle className="flex items-center gap-2 text-lg">
                <Clock className="w-5 h-5 text-blue-600" />
                Call History & Symptom Check
              </SheetTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </SheetHeader>
          
          <CallHistoryContent isMobile={true} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[85vh] p-0 flex flex-col">
        <DialogHeader className="p-6 pb-4 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Clock className="w-5 h-5 text-blue-600" />
            Call History & Symptom Check
          </DialogTitle>
        </DialogHeader>
        
        <CallHistoryContent isMobile={false} />
      </DialogContent>
    </Dialog>
  );
}