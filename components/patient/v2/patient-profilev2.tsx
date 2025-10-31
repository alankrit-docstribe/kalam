import { useState } from "react";
import { Menu, X } from "lucide-react";
import { DealHeader } from "./DealHeader";
import { LeftPanel } from "./LeftPanel";
import { RightPanel } from "./RightPanel";
// import { Toaster } from "@/components/ui/sonner";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function PatientProfileV2() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex h-screen bg-white overflow-hidden flex-col">
      <DealHeader onMobileMenuToggle={() => setMobileMenuOpen(true)} />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Left Panel */}
        <div className="hidden lg:block h-full">
          <LeftPanel />
        </div>

        {/* Mobile Left Panel (Sheet) */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetContent side="left" className="w-[320px] p-0">
            <LeftPanel />
          </SheetContent>
        </Sheet>

        {/* Right Panel (Always visible) */}
        <RightPanel />
      </div>
      
      {/* <Toaster /> */}
    </div>
  );
}
