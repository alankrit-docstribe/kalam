import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Clock, Mail, Phone, User, CheckCircle, XCircle, X, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";

interface EscalationThread {
  id: string;
  title: string;
  priority: 'urgent' | 'high' | 'medium';
  status: 'open' | 'in-progress' | 'resolved' | 'escalated';
  createdAt: Date;
  department: string;
  messages: EscalationMessage[];
}

interface EscalationMessage {
  id: string;
  type: 'escalation' | 'reply' | 'status-update' | 'email' | 'call-log';
  sender: {
    name: string;
    role: string;
    avatar?: string;
    initials: string;
  };
  content: string;
  timestamp: Date;
  isInternal?: boolean;
}

interface EscalationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Mock escalation data
const mockEscalations: EscalationThread[] = [
  {
    id: "esc-001",
    title: "Patient experiencing severe chest pain - requires immediate cardiology consult",
    priority: "urgent",
    status: "in-progress",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    department: "Emergency",
    messages: [
      {
        id: "msg-001",
        type: "escalation",
        sender: { name: "Dr. Sarah Wilson", role: "Emergency Physician", initials: "SW" },
        content: "Patient John Doe (ID: 12345) presenting with severe chest pain, elevated troponins, and concerning ECG changes. Requires immediate cardiology consultation. Patient is stable but needs urgent evaluation for possible STEMI.",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        id: "msg-002",
        type: "status-update",
        sender: { name: "System", role: "Automated", initials: "SYS" },
        content: "Escalation sent to Cardiology department. Priority: URGENT",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000 + 60000),
        isInternal: true
      },
      {
        id: "msg-003",
        type: "email",
        sender: { name: "Dr. Michael Chen", role: "Cardiologist", initials: "MC" },
        content: "Received escalation. Will be there in 10 minutes. Please prepare cath lab and start dual antiplatelet therapy per protocol. ETA 14:30.",
        timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
      },
      {
        id: "msg-004",
        type: "call-log",
        sender: { name: "Dr. Sarah Wilson", role: "Emergency Physician", initials: "SW" },
        content: "Called cardiology fellow - confirmed Dr. Chen is en route. Patient moved to monitored bed. Vitals stable, pain 6/10.",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
      },
      {
        id: "msg-005",
        type: "reply",
        sender: { name: "Dr. Michael Chen", role: "Cardiologist", initials: "MC" },
        content: "Patient evaluated. Confirmed NSTEMI. Proceeding with cardiac catheterization. Family notified. Thank you for the prompt escalation.",
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
      }
    ]
  },
  {
    id: "esc-002", 
    title: "Medication allergy reaction - need pharmacy and allergy specialist review",
    priority: "high",
    status: "resolved",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    department: "Internal Medicine",
    messages: [
      {
        id: "msg-006",
        type: "escalation",
        sender: { name: "Nurse Jennifer Lopez", role: "RN", initials: "JL" },
        content: "Patient Mary Smith developed severe rash and breathing difficulty 30 minutes after receiving new antibiotic. Administered epinephrine and steroids. Need immediate pharmacy and allergy consultation.",
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      },
      {
        id: "msg-007",
        type: "email",
        sender: { name: "Dr. Anna Rodriguez", role: "Pharmacist", initials: "AR" },
        content: "Reviewed medication history. Patient has documented penicillin allergy but was prescribed amoxicillin. This is a clear drug allergy reaction. Recommend discontinuation and alternative antibiotic.",
        timestamp: new Date(Date.now() - 5.5 * 60 * 60 * 1000),
      },
      {
        id: "msg-008",
        type: "reply",
        sender: { name: "Dr. Robert Kim", role: "Allergist", initials: "RK" },
        content: "Patient stabilized. Confirmed Type I hypersensitivity reaction. Updated allergy profile in EMR. Recommended alternative: azithromycin. Will follow up in allergy clinic in 2 weeks.",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      },
      {
        id: "msg-009",
        type: "status-update",
        sender: { name: "System", role: "Automated", initials: "SYS" },
        content: "Escalation resolved. Patient stable, alternative medication prescribed, follow-up scheduled.",
        timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000),
        isInternal: true
      }
    ]
  }
];

const priorityConfig = {
  urgent: { color: "bg-red-500", label: "URGENT", textColor: "text-red-700" },
  high: { color: "bg-orange-500", label: "HIGH", textColor: "text-orange-700" },
  medium: { color: "bg-blue-500", label: "MEDIUM", textColor: "text-blue-700" }
};

const statusConfig = {
  open: { icon: AlertTriangle, color: "text-orange-500", label: "Open" },
  "in-progress": { icon: Clock, color: "text-blue-500", label: "In Progress" },
  resolved: { icon: CheckCircle, color: "text-green-500", label: "Resolved" },
  escalated: { icon: XCircle, color: "text-red-500", label: "Escalated" }
};

const messageTypeConfig = {
  escalation: { icon: AlertTriangle, color: "text-red-500", bgColor: "bg-red-50" },
  reply: { icon: Mail, color: "text-blue-500", bgColor: "bg-blue-50" },
  email: { icon: Mail, color: "text-purple-500", bgColor: "bg-purple-50" },
  "call-log": { icon: Phone, color: "text-green-500", bgColor: "bg-green-50" },
  "status-update": { icon: Clock, color: "text-gray-500", bgColor: "bg-gray-50" }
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

function EscalationMessage({ message, isMobile }: { message: EscalationMessage; isMobile?: boolean }) {
  const config = messageTypeConfig[message.type];
  const Icon = config.icon;

  return (
    <div className={`flex gap-3 p-3 ${isMobile ? 'p-3' : 'p-4'} rounded-lg ${config.bgColor} ${message.isInternal ? 'opacity-75' : ''}`}>
      <Avatar className={`${isMobile ? 'w-7 h-7' : 'w-8 h-8'} flex-shrink-0`}>
        <AvatarImage src={message.sender.avatar} />
        <AvatarFallback className="bg-white border text-xs">
          {message.sender.initials}
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className={`font-medium ${isMobile ? 'text-sm' : 'text-sm'}`}>{message.sender.name}</span>
          <span className={`text-xs text-gray-500 ${isMobile ? 'hidden sm:inline' : ''}`}>{message.sender.role}</span>
          <Icon className={`w-3 h-3 ${config.color}`} />
          <span className="text-xs text-gray-400 ml-auto">
            {formatTimestamp(message.timestamp)}
          </span>
        </div>
        
        {isMobile && (
          <div className="text-xs text-gray-500 mb-1 sm:hidden">
            {message.sender.role}
          </div>
        )}
        
        <p className={`${isMobile ? 'text-sm' : 'text-sm'} text-gray-700 leading-relaxed`}>
          {message.content}
        </p>
        
        {message.type === 'email' && (
          <div className="flex items-center gap-1 mt-2 text-xs text-purple-600">
            <Mail className="w-3 h-3" />
            <span>Email correspondence</span>
          </div>
        )}
        
        {message.type === 'call-log' && (
          <div className="flex items-center gap-1 mt-2 text-xs text-green-600">
            <Phone className="w-3 h-3" />
            <span>Phone consultation</span>
          </div>
        )}
      </div>
    </div>
  );
}

function EscalationThread({ thread, isMobile }: { thread: EscalationThread; isMobile?: boolean }) {
  const priorityStyle = priorityConfig[thread.priority];
  const statusStyle = statusConfig[thread.status];
  const StatusIcon = statusStyle.icon;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* Thread Header */}
      <div className={`bg-gray-50 ${isMobile ? 'p-3' : 'p-4'} border-b`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className={`font-medium text-gray-900 mb-2 leading-tight ${isMobile ? 'text-sm' : ''}`}>
              {thread.title}
            </h3>
            <div className={`flex items-center gap-2 text-sm text-gray-600 ${isMobile ? 'text-xs' : ''}`}>
              <span>{thread.department}</span>
              <span>•</span>
              <span>{formatTimestamp(thread.createdAt)}</span>
            </div>
          </div>
          
          <div className="flex flex-col gap-2 items-end flex-shrink-0">
            <Badge className={`${priorityStyle.color} text-white ${isMobile ? 'text-xs px-2 py-1' : ''}`}>
              {priorityStyle.label}
            </Badge>
            <div className={`flex items-center gap-1 ${isMobile ? 'text-xs' : 'text-sm'} ${statusStyle.color}`}>
              <StatusIcon className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
              <span className={isMobile ? 'hidden sm:inline' : ''}>{statusStyle.label}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className={`space-y-3 ${isMobile ? 'p-3' : 'p-4'}`}>
        {thread.messages.map((message, index) => (
          <div key={message.id}>
            <EscalationMessage message={message} isMobile={isMobile} />
            {index < thread.messages.length - 1 && (
              <div className="flex justify-center my-3">
                <div className="w-8 h-px bg-gray-200"></div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function EscalationContent({ isMobile }: { isMobile?: boolean }) {
  return (
    <>
      <ScrollArea className={`flex-1 ${isMobile ? 'px-4' : 'px-6'}`}>
        <div className={`space-y-6 ${isMobile ? 'pb-4' : 'pb-6'}`}>
          {mockEscalations.map((escalation, index) => (
            <div key={escalation.id}>
              <EscalationThread thread={escalation} isMobile={isMobile} />
              {index < mockEscalations.length - 1 && (
                <Separator className="my-6" />
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
      
      {/* Footer */}
      <div className={`border-t bg-gray-50 ${isMobile ? 'p-3' : 'p-4'}`}>
        <div className={`${isMobile ? 'space-y-3' : 'flex items-center justify-between'} text-sm text-gray-600`}>
          <div className={`flex items-center ${isMobile ? 'justify-center' : ''} gap-4 flex-wrap`}>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>Urgent: 1</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>High: 1</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className={isMobile ? 'text-xs' : ''}>Resolved: 1</span>
            </div>
          </div>
          <div className={`${isMobile ? 'text-center text-xs' : 'text-xs'} text-gray-500`}>
            Updates sync automatically with email system
          </div>
        </div>
      </div>
    </>
  );
}

export function EscalationModal({ isOpen, onClose }: EscalationModalProps) {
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
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Escalation Details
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
            <div className="flex items-center gap-2 pt-2">
              <Badge variant="secondary" className="text-xs">
                {mockEscalations.length} Active Threads
              </Badge>
            </div>
          </SheetHeader>
          
          <EscalationContent isMobile={true} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] p-0 flex flex-col">
        <DialogHeader className="p-6 pb-4 shrink-0">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Escalation Details
            <Badge variant="secondary" className="ml-2">
              {mockEscalations.length} Active Threads
            </Badge>
          </DialogTitle>
        </DialogHeader>
        
        <EscalationContent isMobile={false} />
      </DialogContent>
    </Dialog>
  );
}