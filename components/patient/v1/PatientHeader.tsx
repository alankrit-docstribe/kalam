import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NotificationBadge } from "@/components/ui/notification-badge";
import { ChevronLeft, Phone, Calendar, MapPin, User, Stethoscope, Copy, Check, Edit2, Save, X, AlertTriangle, ThumbsDown, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

interface PatientData {
  name: string;
  patientId: string;
  age: string;
  gender: string;
  phone: string;
  doctor: string;
  department: string;
  lastVisit: string;
  location: string;
}

interface PatientHeaderProps {
  onEscalationClick?: () => void;
  onNegativeFeedbackClick?: () => void;
  escalationCount?: number;
}

export function PatientHeader({ 
  onEscalationClick,
  onNegativeFeedbackClick,
  escalationCount = 0
}: PatientHeaderProps = {}) {
  const [copiedStates, setCopiedStates] = useState<{[key: string]: boolean}>({});
  const [editingField, setEditingField] = useState<string | null>(null);
  const [patientData, setPatientData] = useState<PatientData>({
    name: "Kshitiz Srivastava",
    patientId: "Ch2f519445",
    age: "24 yrs",
    gender: "Male",
    phone: "9177379945",
    doctor: "Dr. Anil Arora",
    department: "General Physician",
    lastVisit: "04 Oct 2024",
    location: "Chennai"
  });
  const [tempValue, setTempValue] = useState("");

  const copyToClipboard = (text: string, label: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedStates(prev => ({ ...prev, [key]: true }));
      toast.success(`${label} copied to clipboard`);
      
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }));
      }, 2000);
    });
  };

  const startEditing = (field: keyof PatientData) => {
    setEditingField(field);
    setTempValue(patientData[field]);
  };

  const saveEdit = () => {
    if (editingField && tempValue.trim()) {
      setPatientData(prev => ({
        ...prev,
        [editingField]: tempValue.trim()
      }));
      toast.success(`${editingField} updated successfully`);
    }
    setEditingField(null);
    setTempValue("");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setTempValue("");
  };

  const genderOptions = ["Male", "Female", "Other"];
  const departmentOptions = [
    "General Physician",
    "Cardiology", 
    "Dermatology",
    "Orthopedics",
    "Pediatrics",
    "Gynecology",
    "Neurology",
    "Ophthalmology",
    "ENT",
    "Psychiatry",
    "Emergency Medicine"
  ];

  const EditableField = ({ 
    field, 
    value, 
    children,
    showEditOnMobile = false
  }: { 
    field: keyof PatientData; 
    value: string; 
    children: React.ReactNode;
    showEditOnMobile?: boolean;
  }) => {
    if (editingField === field) {
      if (field === 'gender') {
        return (
          <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
            <Select value={tempValue} onValueChange={setTempValue}>
              <SelectTrigger className="h-5 w-20 text-xs text-white bg-transparent border-white/30 focus:border-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {genderOptions.map((option) => (
                  <SelectItem key={option} value={option} className="text-xs">
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
              onClick={saveEdit}
            >
              <Save className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
              onClick={cancelEdit}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        );
      }

      if (field === 'department') {
        return (
          <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
            <Select value={tempValue} onValueChange={setTempValue}>
              <SelectTrigger className="h-5 w-32 text-xs text-white bg-transparent border-white/30 focus:border-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {departmentOptions.map((option) => (
                  <SelectItem key={option} value={option} className="text-xs">
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
              onClick={saveEdit}
            >
              <Save className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
              onClick={cancelEdit}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        );
      }

      return (
        <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
          <Input
            value={tempValue}
            onChange={(e) => setTempValue(e.target.value)}
            className="h-5 px-1 text-xs text-white bg-transparent border-white/30 focus:border-white"
            onKeyPress={(e) => {
              if (e.key === 'Enter') saveEdit();
              if (e.key === 'Escape') cancelEdit();
            }}
            autoFocus
          />
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
            onClick={saveEdit}
          >
            <Save className="w-3 h-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 text-white hover:bg-white/20 rounded"
            onClick={cancelEdit}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1 group hover:bg-white/10 px-1 py-0.5 rounded transition-all duration-200">
        {children}
        <Button
          variant="ghost"
          size="sm"
          className={`h-5 w-5 p-0 text-white/70 hover:text-white hover:bg-white/20 opacity-60 group-hover:opacity-100 transition-all duration-200 rounded ml-1 ${
            showEditOnMobile ? 'block' : 'hidden md:block'
          }`}
          onClick={() => startEditing(field)}
        >
          <Edit2 className="w-3 h-3" />
        </Button>
      </div>
    );
  };

  return (
    <div className="text-white">
      {/* Top Navigation Bar */}
      <div 
        className="flex items-center justify-between px-2 md:px-4 py-2" 
        style={{ 
          backgroundColor: '#0f4270',
          borderBottom: '1px solid rgba(255,255,255,0.2)' 
        }}
      >
        <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 text-xs md:text-sm">
          <ChevronLeft className="w-3 h-3 md:w-4 md:h-4 mr-1" />
          <span className="hidden sm:inline">Back to Patients</span>
          <span className="sm:hidden">Back</span>
        </Button>
        
        <div className="flex items-center gap-1 md:gap-2">
          {/* Desktop Only: Negative Feedback and Escalation Buttons */}
          <button 
            onClick={onNegativeFeedbackClick}
            className="h-8 px-3 text-sm font-bold border-2 hidden md:inline-flex items-center gap-1 rounded-md transition-all duration-200 hover:scale-105 shadow-md"
            style={{ 
              backgroundColor: 'white',
              color: '#13538a',
              borderColor: '#13538a'
            }}
          >
            <ThumbsDown className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Negative Feedback</span>
            <span className="lg:hidden">Feedback</span>
          </button>
          
          <div className="relative hidden md:inline-flex">
            <button 
              onClick={onEscalationClick}
              className="h-8 px-3 text-sm font-bold border-2 inline-flex items-center gap-1 rounded-md transition-all duration-200 hover:scale-105 shadow-md"
              style={{ 
                backgroundColor: 'white',
                color: '#13538a',
                borderColor: '#13538a'
              }}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Escalation Details</span>
              <span className="lg:hidden">Escalation</span>
            </button>
            {escalationCount > 0 && (
              <NotificationBadge 
                count={escalationCount} 
                color="orange" 
                animate={true}
                size="sm"
              />
            )}
          </div>
          
          <button className="h-6 md:h-8 px-2 md:px-3 text-xs md:text-sm font-bold hidden md:inline-flex items-center gap-1 rounded-md transition-all duration-200 hover:scale-105 shadow-md border-2" style={{ backgroundColor: 'white', color: '#13538a', borderColor: '#13538a' }}>
            <Phone className="w-3 h-3 md:w-3.5 md:h-3.5" />
            <span>Call</span>
          </button>
          <button className="h-6 md:h-8 px-2 md:px-3 text-xs md:text-sm font-bold hidden md:inline-flex items-center gap-1 rounded-md transition-all duration-200 hover:scale-105 shadow-md border-2" style={{ backgroundColor: 'white', color: '#13538a', borderColor: '#13538a' }}>
            <Clock className="w-3 h-3 md:w-3.5 md:h-3.5" />
            <span>Call History</span>
          </button>
        </div>
      </div>

      {/* Patient Information Section - Desktop Only */}
      <div className="hidden md:block px-2 md:px-4 py-2 md:py-3" style={{ backgroundColor: '#13538a' }}>
        <div className="flex flex-col md:flex-row md:items-start gap-2 md:gap-3">
          {/* Patient Avatar and Main Info */}
          <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-2">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xs md:text-sm">KS</span>
            </div>
          </div>
          
          {/* Patient Details */}
          <div className="flex-1 space-y-2 md:space-y-0">
            {/* Desktop: Name and UHID row */}
            <div className="flex items-center gap-3 mb-2">
              <EditableField field="name" value={patientData.name} showEditOnMobile>
                <h1 className="text-lg text-white">{patientData.name}</h1>
              </EditableField>
              
              <EditableField field="patientId" value={patientData.patientId} showEditOnMobile>
                <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded">
                  <span className="text-white text-xs">UHID:</span>
                  <span className="text-white text-xs font-bold">{patientData.patientId}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 text-white hover:bg-white/20 transition-all duration-200 hover:scale-110"
                    onClick={() => copyToClipboard(patientData.patientId, 'Patient UHID', 'patientId')}
                  >
                    {copiedStates.patientId ? (
                      <Check className="w-3 h-3 text-green-300 animate-in fade-in duration-200" />
                    ) : (
                      <Copy className="w-3 h-3 transition-transform duration-200" />
                    )}
                  </Button>
                </div>
              </EditableField>
            </div>
            
            {/* Demographics - Desktop: Single row layout */}
            <div className="text-xs text-white">
              <div className="flex items-center gap-4">
                <EditableField field="age" value={patientData.age}>
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span className="text-xs">Age: {patientData.age}</span>
                  </div>
                </EditableField>
                
                <EditableField field="gender" value={patientData.gender}>
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span className="text-xs">{patientData.gender}</span>
                  </div>
                </EditableField>
                
                <EditableField field="phone" value={patientData.phone} showEditOnMobile>
                  <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded w-fit">
                    <Phone className="w-3 h-3" />
                    <span className="text-white font-bold text-xs">{patientData.phone}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 text-white hover:bg-white/20 transition-all duration-200"
                      onClick={() => copyToClipboard(patientData.phone, 'Phone Number', 'phoneNumber')}
                    >
                      {copiedStates.phoneNumber ? (
                        <Check className="w-3 h-3 text-green-300 animate-in fade-in duration-200" />
                      ) : (
                        <Copy className="w-3 h-3 transition-transform duration-200" />
                      )}
                    </Button>
                  </div>
                </EditableField>
                
                <EditableField field="doctor" value={patientData.doctor} showEditOnMobile>
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <Badge className="bg-white text-gray-800 hover:bg-gray-100 text-xs px-2 py-0.5 border-0">
                      {patientData.doctor}
                    </Badge>
                  </div>
                </EditableField>
                
                <EditableField field="department" value={patientData.department}>
                  <div className="flex items-center gap-1">
                    <Stethoscope className="w-3 h-3" />
                    <span className="text-xs truncate">{patientData.department}</span>
                  </div>
                </EditableField>
                
                <EditableField field="lastVisit" value={patientData.lastVisit}>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span className="text-xs">Last: {patientData.lastVisit}</span>
                  </div>
                </EditableField>
                
                <EditableField field="location" value={patientData.location}>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span className="text-xs">{patientData.location}</span>
                  </div>
                </EditableField>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}