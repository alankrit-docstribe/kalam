"use client";

import { PatientHeader } from "@/components/patient/PatientHeader";
import { PatientDemographics } from "@/components/patient/PatientDemographics";
import { PrescriptionViewer } from "@/components/patient/PrescriptionViewer";
import { TaskManager } from "@/components/patient/TaskManager";
import { FloatingActionButtons } from "@/components/patient/FloatingActionButtons";
import { EscalationModal } from "@/components/patient/EscalationModal";
import { CallHistoryModal } from "@/components/patient/CallHistoryModal";
import { FollowUpModal, type FollowUpData } from "@/components/patient/FollowUpModal";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { toast } from "sonner";
import { useMobilePanelState } from "@/hook/useMobileView";
import { LAYOUT } from "@/utils/constants";
import { useState } from "react";

export default function PatientProfile() {
  const { 
    isMobile, 
    leftPanelVisible, 
    toggleLeftPanel, 
    hideLeftPanel 
  } = useMobilePanelState();

  // Modal state
  const [isEscalationModalOpen, setIsEscalationModalOpen] = useState(false);
  const [isCallHistoryModalOpen, setIsCallHistoryModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  // Mock notification counts - in real app these would come from your data/API
  const callHistoryCount = 7; // Example: 7 pending call history items
  const escalationCount = 0;  // No escalations

  // Selected prescription state for timeline view
  const [selectedPrescriptionIndex, setSelectedPrescriptionIndex] = useState(0);

  const handlePrescriptionClick = () => {
    toggleLeftPanel();
  };

  const handleTimelineTaskClick = (prescriptionImage: string) => {
    // Find the index of the prescription image
    const index = prescriptionImages.indexOf(prescriptionImage);
    if (index !== -1) {
      setSelectedPrescriptionIndex(index);
      // Show prescription panel on mobile
      if (isMobile) {
        toggleLeftPanel();
      }
    }
  };

  const handleCallClick = () => {
    // Handle call functionality
    console.log('Call clicked');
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
    console.log('Negative feedback clicked');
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
    console.log('Follow-up data submitted:', data);
    // In real app, this would update the patient status
    toast.success('Patient follow-up status updated successfully');
  };

  // Mock prescription images - multiple images for navigation demo
  const prescriptionImages = [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=800&h=1000&fit=crop",
    "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=800&h=1000&fit=crop"
  ];

  return (
    <div className="h-full flex flex-col bg-gray-100">
      {/* Mobile Header */}
      <div className="md:hidden sticky top-0 z-40 bg-white shadow-sm border-b">
        <PatientHeader
          onEscalationClick={handleEscalationClick}
          onNegativeFeedbackClick={handleNegativeFeedbackClick}
          escalationCount={escalationCount}
        />
        <PatientDemographics />
      </div>

      {/* Desktop: Demographics with integrated buttons (NO PatientHeader) */}
      <div className="hidden md:block">
        <PatientDemographics
          onEscalationClick={handleEscalationClick}
          onNegativeFeedbackClick={handleNegativeFeedbackClick}
          onCallClick={handleCallClick}
          onCallHistoryClick={handleHistoryClick}
          escalationCount={escalationCount}
        />
      </div>

      {/* Main Dashboard Content */}
      <DashboardLayout
        leftPanel={
          <PrescriptionViewer
            onClose={hideLeftPanel}
            isMobile={isMobile}
            initialImageIndex={selectedPrescriptionIndex}
          />
        }
        rightPanel={<TaskManager onFollowUpClick={handleFollowUpClick} onTimelineTaskClick={handleTimelineTaskClick} />}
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