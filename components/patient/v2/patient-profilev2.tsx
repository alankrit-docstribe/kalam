"use client"

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { DealHeader } from "./DealHeader";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import type { Patient } from "@/lib/types/patient.types";

interface PatientProfileV2Props {
  patient: Patient;
}

export function PatientProfileV2({ patient }: PatientProfileV2Props) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden flex-col">
      <DealHeader patient={patient} onMobileMenuToggle={() => setMobileMenuOpen(true)} />

      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Left Panel */}
        <div className="hidden lg:block h-full">
          <LeftPanel patient={patient} />
        </div>

        {/* Mobile Left Panel (Sheet) */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="left" className="w-[320px] p-0">
            <LeftPanel patient={patient} />
          </SheetContent>
        </Sheet>

        {/* Right Panel (Always visible) */}
        <RightPanel patient={patient} />
      </div>
    </div>
  );
}
