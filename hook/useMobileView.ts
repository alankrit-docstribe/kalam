import { useState, useEffect } from "react";

export function useMobileView() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    // Check on mount
    checkMobile();

    // Add event listener
    window.addEventListener('resize', checkMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

export function useMobilePanelState(initialDesktopState: boolean = true) {
  const [showLeftPanel, setShowLeftPanel] = useState(false);
  const isMobile = useMobileView();

  const toggleLeftPanel = () => {
    setShowLeftPanel(prev => !prev);
  };

  const hideLeftPanel = () => {
    setShowLeftPanel(false);
  };

  const showLeftPanelFn = () => {
    setShowLeftPanel(true);
  };

  // On desktop, use initialDesktopState; on mobile, use showLeftPanel
  const leftPanelVisible = isMobile ? showLeftPanel : initialDesktopState;

  return {
    isMobile,
    showLeftPanel,
    leftPanelVisible,
    toggleLeftPanel,
    hideLeftPanel,
    showLeftPanelFn
  };
}