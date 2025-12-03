"use client";

import { PatientHeader } from "@/components/patient/v1/PatientHeader";
import { PatientDemographics } from "@/components/patient/v1/PatientDemographics";
import { PrescriptionViewer } from "@/components/patient/v1/PrescriptionViewer";
import { TaskManager } from "@/components/patient/v1/TaskManager";
import { FloatingActionButtons } from "@/components/patient/v1/FloatingActionButtons";
import { EscalationModal } from "@/components/patient/v1/EscalationModal";
import { CallHistoryModal } from "@/components/patient/v1/CallHistoryModal";
import { FollowUpModal, type FollowUpData } from "@/components/patient/v1/FollowUpModal";
import { VerificationScreen } from "@/components/patient/v1/VerificationScreen";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { toast } from "sonner";
import { useMobilePanelState } from "@/hook/useMobileView";
import { usePatientProfile } from "@/hook/usePatientProfile";
import { useAuth } from "@/lib/context/auth-context";
import { LAYOUT } from "@/utils/constants";
import { useMemo, useState } from "react";

interface PatientProfileProps {
  patientId: string;
}

/**
 * Parse UHID to extract age, gender, and phone number
 * Format: age_gender_number (e.g., "62_female_9876543211")
 * Returns empty strings if UHID doesn't match expected format
 */
function parseUHID(uhid: string): { age: string; gender: string; phone: string } {
  const parts = uhid.split('_');

  if (parts.length === 3) {
    const [age, gender, phone] = parts;
    return {
      age: age || '',
      gender: gender ? gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase() : '',
      phone: phone || ''
    };
  }

  // Return empty if UHID doesn't match expected format
  return {
    age: '',
    gender: '',
    phone: ''
  };
}

function formatStringValue(value?: string | number | null): string {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function formatGenderValue(gender?: string | null): string {
  const formatted = formatStringValue(gender);
  if (!formatted) return '';

  const normalized = formatted.toLowerCase();
  if (normalized === 'm' || normalized === 'male') return 'Male';
  if (normalized === 'f' || normalized === 'female') return 'Female';
  if (normalized === 'o' || normalized === 'other') return 'Other';

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export default function PatientProfile({ patientId }: PatientProfileProps) {
  const { patient, loading, error, refetch } = usePatientProfile(patientId);
  const { user } = useAuth();
  // console.log("users",user)
  const {
    isMobile,
    leftPanelVisible,
    toggleLeftPanel,
    hideLeftPanel
  } = useMobilePanelState(false); // Start with prescription panel collapsed on desktop

  // Modal state
  const [isEscalationModalOpen, setIsEscalationModalOpen] = useState(false);
  const [isCallHistoryModalOpen, setIsCallHistoryModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  // Derived data from patient
  const callHistoryCount = patient?.call_history?.length || 0;
  const escalationCount = patient?.escalation_status ? 1 : 0;

  // Selected prescription state for timeline view
  const [selectedPrescriptionIndex, setSelectedPrescriptionIndex] = useState(0);

  const parsedUHIDData = useMemo(() => {
    if (!patient?.uhid) {
      return { age: '', gender: '', phone: '' };
    }
    return parseUHID(patient.uhid);
  }, [patient?.uhid]);

  const verificationPatientData = useMemo(() => {
    if (!patient) {
      return { firstName: '', lastName: '', age: '', gender: '', phone: '' };
    }

    const phiData = patient.phi || {};
    const phiName = formatStringValue(phiData.name);
    const [phiFirstName, ...phiRemainingName] = phiName ? phiName.split(/\s+/) : [];

    return {
      firstName: phiFirstName || '',
      lastName: phiRemainingName.join(' '),
      age: formatStringValue(phiData.age) || parsedUHIDData.age,
      gender: formatGenderValue(phiData.gender) || parsedUHIDData.gender,
      phone: formatStringValue(phiData.phone) || parsedUHIDData.phone
    };
  }, [patient, parsedUHIDData]);

  // Loading state
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading patient profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !patient) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h3 className="text-red-800 font-semibold mb-2">Error Loading Patient Profile</h3>
            <p className="text-red-600 text-sm">{error || "Patient not found"}</p>
          </div>
        </div>
      </div>
    );
  }

  // Show verification screen if patient is not verified
  if (patient.is_verified === false) {
    // Parse UHID to get initial patient data (memoized above)
    const parsedData = parsedUHIDData;

    // Get all prescription images from visits
    const allPrescriptionImages: string[] = [];
    patient.visits?.forEach(visit => {
      // console.log('[PatientProfile] Processing visit:', {
      //   visit_id: visit.visit_id,
      //   prescription_ids: visit.prescription_ids,
      //   prescription_images_count: visit.prescription_images?.length
      // });

      visit.prescription_images?.forEach(prescription => {
        // console.log('[PatientProfile] Prescription images:', {
        //   prescription_id: prescription.prescription_id,
        //   image_urls: prescription.image_urls
        // });
        prescription.image_urls.forEach(url => {
          allPrescriptionImages.push(url);
        });
      });
    });

    // Get the first prescription ID from the fetched prescription images
    // Use prescription_id from API response (NOT file_id from prescription_ids array)
    const firstPrescriptionId = patient.visits?.[0]?.prescription_images?.[0]?.prescription_id || null;

    // console.log('[PatientProfile] Showing verification screen', {
    //   patientId,
    //   firstPrescriptionId,
    //   'file_id (from prescription_ids)': patient.visits?.[0]?.prescription_ids?.[0],
    //   'prescription_id (from API)': patient.visits?.[0]?.prescription_images?.[0]?.prescription_id,
    //   userId: user?.user,
    //   parsedData,
    //   verificationPatientData,
    //   allPrescriptionImages,
    //   totalImages: allPrescriptionImages.length,
    //   patient: {
    //     uhid: patient.uhid,
    //     is_verified: patient.is_verified,
    //     visits: patient.visits?.length
    //   }
    // });

    const handleVerification = async () => {
      // console.log('[PatientProfile] Verification completed, refetching patient data');
      // After successful verification (handled by VerificationScreen), refetch the patient data
      await refetch();
    };

    // Get user ID - user.user is directly the user ID string
    const userId = typeof user?.user === 'string' ? user.user : user?.user?.id;

    // console.log('[PatientProfile] User ID for verification:', {
    //   'user.user (direct ID)': user?.user,
    //   'typeof user.user': typeof user?.user,
    //   'userId (final)': userId
    // });

    // Get workflow_code from patient's workflow_code field
    const workflowCode = patient.workflow_code || undefined;
    // console.log('[PatientProfile] Workflow code for verification:', {
    //   workflowCode,
    //   fromWorkflowCode: patient.workflow_code
    // });

    return (
      <VerificationScreen
        onVerify={handleVerification}
        prescriptionImages={allPrescriptionImages}
        patientData={verificationPatientData}
        patientId={patientId}
        prescriptionId={firstPrescriptionId || undefined}
        verifiedBy={userId || undefined}
        workflowCode={workflowCode}
        uploadedBy={patient.uploaded_by}
      />
    );
  }

  const handlePrescriptionClick = () => {
    toggleLeftPanel();
  };

  const handleTimelineTaskClick = (prescriptionImage: string) => {
    // Find the index of the prescription image across all visits
    let globalIndex = 0;
    let found = false;

    for (const visit of patient?.visits || []) {
      for (const prescription of visit.prescription_images || []) {
        for (const imageUrl of prescription.image_urls) {
          if (imageUrl === prescriptionImage) {
            setSelectedPrescriptionIndex(globalIndex);
            found = true;
            break;
          }
          globalIndex++;
        }
        if (found) break;
      }
      if (found) break;
    }

    // Show prescription panel on mobile
    if (isMobile && found) {
      toggleLeftPanel();
    }
  };

  const handleCallClick = () => {
    // Handle call functionality
    // console.log('Call clicked');
    // Hide prescription when other actions are taken on mobile
    if (isMobile) {
      hideLeftPanel();
    }
  };

  const handleHistoryClick = () => {
    setIsCallHistoryModalOpen(true);
    // Hide prescription when other actions are taken on mobile
    if (isMobile) {
      hideLeftPanel();
    }
  };

  const handleEscalationClick = () => {
    setIsEscalationModalOpen(true);
    // Hide prescription when other actions are taken on mobile
    if (isMobile) {
      hideLeftPanel();
    }
  };

  const handleNegativeFeedbackClick = () => {
    // Handle negative feedback functionality
    // console.log('Negative feedback clicked');
    // In real app, you would open a feedback form modal
    toast.success('Negative feedback form would open here');
    // Hide prescription when other actions are taken on mobile
    if (isMobile) {
      hideLeftPanel();
    }
  };

  const handleFollowUpClick = () => {
    setIsFollowUpModalOpen(true);
    // Hide prescription when other actions are taken on mobile
    if (isMobile) {
      hideLeftPanel();
    }
  };

  const handleFollowUpSubmit = (data: FollowUpData) => {
    // console.log('Follow-up data submitted:', data);
    // In real app, this would update the patient status
    toast.success('Patient follow-up status updated successfully');
  };

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-40 bg-white shadow-sm border-b">
        <PatientHeader
          onEscalationClick={handleEscalationClick}
          onNegativeFeedbackClick={handleNegativeFeedbackClick}
          escalationCount={escalationCount}
        />
        <PatientDemographics
          patient={patient}
          onFollowUpClick={handleFollowUpClick}
        />
      </div>

      {/* Desktop: Demographics with integrated buttons (NO PatientHeader) */}
      <div className="hidden md:block md:ml-3">
        <PatientDemographics
          patient={patient}
          onEscalationClick={handleEscalationClick}
          onNegativeFeedbackClick={handleNegativeFeedbackClick}
          onCallClick={handleCallClick}
          onCallHistoryClick={handleHistoryClick}
          onFollowUpClick={handleFollowUpClick}
          escalationCount={escalationCount}
        />
      </div>

      {/* Main Dashboard Content */}
      <DashboardLayout
        leftPanel={
          <PrescriptionViewer
            visits={patient.visits}
            onClose={hideLeftPanel}
            isMobile={isMobile}
            initialImageIndex={selectedPrescriptionIndex}
          />
        }
        rightPanel={<TaskManager patient={patient} onFollowUpClick={handleFollowUpClick} onTimelineTaskClick={handleTimelineTaskClick} />}
        leftPanelVisible={leftPanelVisible}
        leftPanelWidth={LAYOUT.desktopLeftPanelWidth}
        onLeftPanelClose={hideLeftPanel}
      />

      {/* Mobile Floating Action Buttons */}
      <FloatingActionButtons
        onPrescriptionClick={handlePrescriptionClick}
        onCallClick={handleCallClick}
        onHistoryClick={handleHistoryClick}
        isPrescriptionActive={leftPanelVisible && isMobile}
        callHistoryCount={callHistoryCount}
      />

      {/* Escalation Modal */}
      <EscalationModal
        isOpen={isEscalationModalOpen}
        onClose={() => setIsEscalationModalOpen(false)}
      />

      {/* Call History Modal */}
      <CallHistoryModal
        isOpen={isCallHistoryModalOpen}
        onClose={() => setIsCallHistoryModalOpen(false)}
      />

      {/* Follow-Up Modal */}
      <FollowUpModal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        onSubmit={handleFollowUpSubmit}
      />

      {/* Toast Notifications */}
      {/* <Toaster /> */}
    </div>
  );
}
