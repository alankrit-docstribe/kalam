"use client"

import { useState } from "react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { Patient } from "@/lib/types/patient.types";
import { DealHeader } from "./DealHeader";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";

interface PatientProfileProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

/**
 * Default Workflow Patient Profile
 *
 * This component renders the standard patient profile for default workflow patients.
 * It includes basic patient information without workflow-specific sections.
 */
export function PatientProfile({ patient, onPatientUpdate }: PatientProfileProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden flex-col ml-6">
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
    </div>
  );
}
