import { useState } from 'react';
import { User, Copy, Check, Calendar, Phone, Hash, Edit2, Edit3, Stethoscope, Building2, AlertTriangle, ThumbsDown, Clock, MoreVertical, Save, X, ChevronDown, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { NotificationBadge } from '@/components/ui/notification-badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Patient } from '@/lib/types/patient.types';

interface PatientDemographicsProps {
  patient: Patient;
  onEscalationClick?: () => void;
  onNegativeFeedbackClick?: () => void;
  onCallClick?: () => void;
  onCallHistoryClick?: () => void;
  onFollowUpClick?: () => void;
  escalationCount?: number;
}

export function PatientDemographics({
  patient,
  onEscalationClick,
  onNegativeFeedbackClick,
  onCallClick,
  onCallHistoryClick,
  onFollowUpClick,
  escalationCount = 0
}: PatientDemographicsProps) {
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState('');

  // Extract patient info from API data
  const formatVisitDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0]; // yyyy-mm-dd
  };

  const [patientInfo, setPatientInfo] = useState({
    name: patient.phi.name,
    uhid: patient.uhid, // Display UHID in the UI
    age: patient.phi.age,
    gender: patient.phi.gender || 'Not specified',
    phone: patient.phi.phone,
    visitDate: patient.last_visit?.visit_date ? formatVisitDate(patient.last_visit.visit_date) : '',
    doctor: patient.last_visit?.doctor_name || '',
    department: patient.last_visit?.department || ''
  });

  // Format date from yyyy-mm-dd to dd-mm-yyyy
  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split('-');
    return `${day}-${month}-${year}`;
  };

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success(`${field} copied`);
    setTimeout(() => setCopiedField(null), 2000);
  };
  
  // Desktop inline editing functions
  const startEditing = (field: string, value: string) => {
    setEditingField(field);
    setTempValue(value);
  };

  const saveEdit = (field: string) => {
    if (tempValue.trim()) {
      setPatientInfo(prev => ({
        ...prev,
        [field]: tempValue.trim()
      }));
      toast.success(`${field} updated successfully`);
    }
    setEditingField(null);
    setTempValue('');
  };

  const cancelEdit = () => {
    setEditingField(null);
    setTempValue('');
  };

  const genderOptions = ['Male', 'Female', 'Other'];
  const departmentOptions = [
    'Cardiology',
    'General Physician',
    'Dermatology',
    'Orthopedics',
    'Pediatrics',
    'Gynecology',
    'Neurology',
    'Ophthalmology',
    'ENT',
    'Psychiatry',
    'Emergency Medicine'
  ];

  return (
    <>
      {/* Mobile: Demographics Card - Always Expanded */}
      <div className="md:hidden relative">
        <div 
          className="border-b bg-white"
          style={{
            borderColor: '#13538a'
          }}
        >
          {/* Full Details - Always Visible */}
          <div className="px-3 py-2.5">
                {/* Header with Name, Badges and Edit */}
                <div className="flex items-start justify-between mb-2 gap-2">
                  <div className="flex-1 min-w-0">
                    {/* Name with Badges */}
                    <div className="flex items-center gap-1.5 flex-wrap mb-1">
                      <h3 className="text-sm font-bold text-gray-900 truncate">{patientInfo.name}</h3>
                      <Badge 
                        variant="secondary" 
                        className="text-[10px] px-1.5 py-0 h-4 bg-blue-100 text-blue-700 border-blue-200 font-medium"
                      >
                        IP Potential
                      </Badge>
                      <Badge 
                        variant="secondary" 
                        className="text-[10px] px-1.5 py-0 h-4 bg-red-100 text-red-700 border-red-200 font-medium"
                      >
                        High Risk
                      </Badge>
                    </div>
                    {/* Age & Gender */}
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                      <User className="w-3 h-3" />
                      <span>{patientInfo.age} • {patientInfo.gender}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsEditDrawerOpen(true)}
                    className="p-1.5 hover:bg-gray-100 rounded-md transition-colors flex-shrink-0 active:scale-95"
                    title="Edit"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                </div>

                {/* Part 1: Patient Basic Info - Inline */}
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  {/* UHID - Highlighted */}
                  <InfoItem
                    icon={Hash}
                    label="ID"
                    value={patientInfo.uhid}
                    onCopy={() => handleCopy(patientInfo.uhid, 'UHID')}
                    copied={copiedField === 'UHID'}
                    highlight
                  />

                  {/* Phone */}
                  <InfoItem
                    icon={Phone}
                    label="Phone"
                    value={patientInfo.phone}
                    onCopy={() => handleCopy(patientInfo.phone, 'Phone')}
                    copied={copiedField === 'Phone'}
                  />
                </div>

                {/* Part 2: Doctor & Visit Info - Inline with Actions Dropdown */}
                <div className="flex items-center justify-between gap-2 text-xs text-gray-600 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-3 flex-wrap flex-1 min-w-0">
                    {/* Doctor - Highlighted */}
                    <div className="flex items-center gap-1">
                      <Stethoscope className="w-3 h-3 text-blue-600" />
                      <span className="font-bold text-gray-900">{patientInfo.doctor}</span>
                    </div>

                    <span className="text-gray-300">|</span>

                    {/* Department */}
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-blue-600" />
                      <span>{patientInfo.department}</span>
                    </div>

                    <span className="text-gray-300">|</span>

                    {/* Visit Date */}
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-blue-600" />
                      <span>{formatDate(patientInfo.visitDate)}</span>
                    </div>
                  </div>

                  {/* Actions Dropdown - Mobile Only */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex-shrink-0 p-1.5 hover:bg-gray-100 rounded-md transition-colors relative active:scale-95"
                        title="Actions"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-600" />
                        {escalationCount > 0 && (
                          <NotificationBadge 
                            count={escalationCount} 
                            color="orange" 
                            animate={true}
                            size="sm"
                          />
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem onClick={onFollowUpClick}>
                        <ClipboardList className="w-4 h-4 mr-2 text-purple-600" />
                        <span>Follow Up</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={onNegativeFeedbackClick}>
                        <ThumbsDown className="w-4 h-4 mr-2 text-gray-600" />
                        <span>Negative Feedback</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={onEscalationClick}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex items-center">
                            <AlertTriangle className="w-4 h-4 mr-2 text-orange-600" />
                            <span>Escalation Details</span>
                          </div>
                          {escalationCount > 0 && (
                            <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-700 text-xs px-1.5 py-0">
                              {escalationCount}
                            </Badge>
                          )}
                        </div>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </div>

      {/* Desktop: Full Demographics with Action Buttons */}
      <div className="hidden md:block bg-white border-b shadow-sm">
        <div className="px-4 py-2 -mt-3">
          {/* Top Row: Patient Name, Badges, and Action Buttons */}
          <div className="flex items-center justify-between mb-2">
            {/* Left: Name and Badges */}
            <div className="flex items-center gap-1.5">
              {/* Editable Name */}
              {editingField === 'name' ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-7 px-2 text-lg font-bold w-48"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('name');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={() => saveEdit('name')}
                  >
                    <Save className="w-3.5 h-3.5 text-green-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0"
                    onClick={cancelEdit}
                  >
                    <X className="w-3.5 h-3.5 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 group">
                  <h2 className="text-lg font-bold text-gray-900">{patientInfo.name}</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 opacity-60 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('name', patientInfo.name)}
                  >
                    <Edit2 className="w-3.5 h-3.5 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
              
              <Badge 
                variant="secondary" 
                className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 border-blue-200 font-medium"
              >
                IP Potential
              </Badge>
              <Badge 
                variant="secondary" 
                className="text-xs px-2 py-0.5 bg-red-100 text-red-700 border-red-200 font-medium"
              >
                High Risk
              </Badge>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-1.5">
              {/* Call Button */}
              <button 
                onClick={onCallClick}
                className="h-8 px-3 text-xs font-medium border-2 inline-flex items-center gap-1.5 rounded-md transition-all duration-150"
                style={{
                  borderColor: '#13538a',
                  color: '#13538a',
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
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </button>
              
              {/* Call History Button */}
              <button 
                onClick={onCallHistoryClick}
                className="h-8 px-3 text-xs font-medium border-2 inline-flex items-center gap-1.5 rounded-md transition-all duration-150"
                style={{
                  borderColor: '#13538a',
                  color: '#13538a',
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
                <span>Call History</span>
              </button>

              {/* Actions Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button 
                    className="h-8 text-xs font-medium border-2 inline-flex items-center rounded-md transition-all duration-150 relative overflow-hidden"
                    style={{
                      borderColor: '#13538a',
                      color: '#13538a',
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
                    <span className="px-3">Actions</span>
                    <div className="h-full w-px bg-gray-400/40" style={{ margin: '0' }}></div>
                    <span className="px-2 inline-flex items-center">
                      <ChevronDown className="w-3.5 h-3.5" />
                    </span>
                    {escalationCount > 0 && (
                      <NotificationBadge 
                        count={escalationCount} 
                        color="orange" 
                        animate={true}
                        size="sm"
                      />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={onFollowUpClick}>
                    <ClipboardList className="w-4 h-4 mr-2 text-purple-600" />
                    <span>Follow Up</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onNegativeFeedbackClick}>
                    <ThumbsDown className="w-4 h-4 mr-2 text-gray-600" />
                    <span>Negative Feedback</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onEscalationClick}>
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center">
                        <AlertTriangle className="w-4 h-4 mr-2 text-orange-600" />
                        <span>Escalation Details</span>
                      </div>
                      {escalationCount > 0 && (
                        <Badge variant="secondary" className="ml-2 bg-orange-100 text-orange-700 text-xs px-1.5 py-0">
                          {escalationCount}
                        </Badge>
                      )}
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Patient Details - Compact Inline Layout with Individual Editing */}
          <div className="flex items-center gap-2.5 flex-wrap text-sm text-gray-600">
            {/* Age - Editable */}
            <div className="flex items-center gap-1.5 group">
              <User className="w-4 h-4 text-blue-600" />
              {editingField === 'age' ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-6 px-2 text-sm w-20"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('age');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('age')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span>{patientInfo.age}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('age', patientInfo.age)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
              <span>•</span>
              {/* Gender - Editable */}
              {editingField === 'gender' ? (
                <div className="flex items-center gap-1">
                  <Select value={tempValue} onValueChange={setTempValue}>
                    <SelectTrigger className="h-6 w-24 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {genderOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('gender')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span>{patientInfo.gender}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('gender', patientInfo.gender)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
            </div>

            <span className="text-gray-300">|</span>

            {/* UHID - Editable with Copy */}
            <div className="flex items-center gap-1.5 group">
              <Hash className="w-4 h-4 text-blue-600" />
              <span className="text-gray-500">ID:</span>
              {editingField === 'uhid' ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-6 px-2 text-sm w-28 font-bold"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('uhid');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('uhid')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <>
                  <span className="font-bold text-gray-900">{patientInfo.uhid}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('uhid', patientInfo.uhid)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                  <button
                    onClick={() => handleCopy(patientInfo.uhid, 'UHID')}
                    className="p-1 hover:bg-gray-100 rounded transition-colors active:scale-90"
                  >
                    {copiedField === 'UHID' ? (
                      <Check className="w-3.5 h-3.5 text-green-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                </>
              )}
            </div>

            <span className="text-gray-300">|</span>

            {/* Phone - Editable with Copy */}
            <div className="flex items-center gap-1.5 group">
              <Phone className="w-4 h-4 text-blue-600" />
              <span className="text-gray-500">Phone:</span>
              {editingField === 'phone' ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-6 px-2 text-sm w-28 font-medium"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('phone');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('phone')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <>
                  <span className="font-medium text-gray-900">{patientInfo.phone}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('phone', patientInfo.phone)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                  <button
                    onClick={() => handleCopy(patientInfo.phone, 'Phone')}
                    className="p-1 hover:bg-gray-100 rounded transition-colors active:scale-90"
                  >
                    {copiedField === 'Phone' ? (
                      <Check className="w-3.5 h-3.5 text-green-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </button>
                </>
              )}
            </div>

            <span className="text-gray-300">|</span>

            {/* Doctor - Editable & Highlighted */}
            <div className="flex items-center gap-1.5 group">
              <Stethoscope className="w-4 h-4 text-blue-600" />
              {editingField === 'doctor' ? (
                <div className="flex items-center gap-1">
                  <Input
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-6 px-2 text-sm w-36 font-bold"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('doctor');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('doctor')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="font-bold text-gray-900">{patientInfo.doctor}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('doctor', patientInfo.doctor)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
            </div>

            <span className="text-gray-300">|</span>

            {/* Department - Editable */}
            <div className="flex items-center gap-1.5 group">
              <Building2 className="w-4 h-4 text-blue-600" />
              {editingField === 'department' ? (
                <div className="flex items-center gap-1">
                  <Select value={tempValue} onValueChange={setTempValue}>
                    <SelectTrigger className="h-6 w-36 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {departmentOptions.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('department')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span>{patientInfo.department}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('department', patientInfo.department)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
            </div>

            <span className="text-gray-300">|</span>

            {/* Visit Date - Editable */}
            <div className="flex items-center gap-1.5 group">
              <Calendar className="w-4 h-4 text-blue-600" />
              {editingField === 'visitDate' ? (
                <div className="flex items-center gap-1">
                  <Input
                    type="date"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    className="h-6 px-2 text-sm w-32"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveEdit('visitDate');
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    autoFocus
                  />
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => saveEdit('visitDate')}>
                    <Save className="w-3 h-3 text-green-600" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={cancelEdit}>
                    <X className="w-3 h-3 text-red-600" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span>{formatDate(patientInfo.visitDate)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-5 w-5 p-0 opacity-50 group-hover:opacity-100 transition-opacity"
                    onClick={() => startEditing('visitDate', patientInfo.visitDate)}
                  >
                    <Edit2 className="w-3 h-3 text-blue-500 hover:text-blue-700" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Edit Drawer - Mobile Optimized */}
      <Drawer open={isEditDrawerOpen} onOpenChange={setIsEditDrawerOpen}>
        <DrawerContent className="max-h-[95vh]">
          <DrawerHeader className="text-left border-b">
            <DrawerTitle>Edit Patient Details</DrawerTitle>
            <DrawerDescription>
              Update patient information
            </DrawerDescription>
          </DrawerHeader>
          <div className="p-4 space-y-4 overflow-y-auto">
            <p className="text-sm text-gray-600">Edit form would go here...</p>
            <Button 
              onClick={() => setIsEditDrawerOpen(false)}
              className="w-full"
              style={{ backgroundColor: '#13538a' }}
            >
              Save Changes
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

// Info Item Component - Inline Style (No Box)
interface InfoItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  onCopy?: () => void;
  copied?: boolean;
  highlight?: boolean;
}

function InfoItem({ icon: Icon, label, value, onCopy, copied = false, highlight = false }: InfoItemProps) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      <Icon className="w-3 h-3 text-blue-600 flex-shrink-0" />
      <span className="text-gray-500">{label}:</span>
      <span className={`${highlight ? 'text-gray-900 font-bold' : 'text-gray-900 font-medium'}`}>{value}</span>
      {onCopy && (
        <button
          onClick={onCopy}
          className="p-0.5 hover:bg-gray-100 rounded transition-colors active:scale-90"
        >
          {copied ? (
            <Check className="w-3 h-3 text-green-600" />
          ) : (
            <Copy className="w-3 h-3 text-gray-400" />
          )}
        </button>
      )}
    </div>
  );
}
