"use client"

import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { Patient } from "@/lib/types/patient.types";
import { DealHeader } from "./DealHeader";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { CallFloatingButton } from "@/components/patient/v1/CallFloatingButton";

interface PatientProfileProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

/**
 * Cancer Workflow Patient Profile
 *
 * This component renders the patient profile for cancer workflow patients.
 * It includes cancer-specific components like Care Plan, Treatment Details, etc.
 */
export function PatientProfile({ patient, onPatientUpdate }: PatientProfileProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden flex-col md:ml-6 mt-4">
      <DealHeader
        patient={patient}
        onMobileMenuToggle={() => setMobileMenuOpen(true)}
        onPatientUpdate={onPatientUpdate}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Left Panel */}
        <div className="hidden lg:block h-full">
          <LeftPanel patient={patient} onPatientUpdate={onPatientUpdate} />
        </div>

        {/* Mobile Left Panel (Sheet) */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="left" className="w-[320px] p-0">
            <LeftPanel patient={patient} onPatientUpdate={onPatientUpdate} />
          </SheetContent>
        </Sheet>

        {/* Right Panel (Always visible) */}
        <RightPanel patient={patient} onPatientUpdate={onPatientUpdate} />
      </div>

      {/* Floating Call Button */}
      <CallFloatingButton phoneNumber={patient.phi.phone} />
    </div>
  );
}
