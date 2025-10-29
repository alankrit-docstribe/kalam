import { ReactNode, useState, useEffect } from "react";

interface DashboardLayoutProps {
  leftPanel?: ReactNode;
  rightPanel?: ReactNode;
  leftPanelVisible?: boolean;
  onLeftPanelClose?: () => void;
  leftPanelWidth?: number; // percentage for desktop
  className?: string;
}

export function DashboardLayout({ 
  leftPanel, 
  rightPanel, 
  leftPanelVisible = true,
  onLeftPanelClose,
  leftPanelWidth = 40,
  className = ""
}: DashboardLayoutProps) {
  const [isMounted, setIsMounted] = useState(false);
  const rightPanelWidth = 100 - leftPanelWidth;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getDesktopStyles = () => ({
    leftPanel: {
      width: isMounted && window.innerWidth >= 768 ? `${leftPanelWidth}%` : '100%'
    },
    rightPanel: {
      width: isMounted && window.innerWidth >= 768 ? `${rightPanelWidth}%` : '100%'
    }
  });

  const styles = getDesktopStyles();

  return (
    <div className={`flex flex-col md:flex-row gap-2 md:gap-3 px-2 md:px-3 md:-py-2  md:pt-2 md:ml-2 pb-0 md:pb-0 h-full ${className}`}>
      {/* Left Panel - Prescription Section */}
      {leftPanel && (
        <div
          className={`w-full order-2 md:order-1 transition-all duration-200 h-full ${
            leftPanelVisible ? 'block' : 'hidden md:block'
          }`}
          style={styles.leftPanel}
          data-section="left-panel"
        >
          <div className="h-full">
            {leftPanel}
          </div>
        </div>
      )}

      {/* Right Panel - Tasks Section */}
      {rightPanel && (
        <div
          className={`w-full order-1 md:order-2 transition-all duration-200 h-full ${
            leftPanelVisible ? 'hidden md:block' : 'block'
          }`}
          style={styles.rightPanel}
          data-section="right-panel"
        >
          <div className="h-full">
            {rightPanel}
          </div>
        </div>
      )}
    </div>
  );
}