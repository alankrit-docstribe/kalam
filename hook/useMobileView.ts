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

export function useMobilePanelState() {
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

  // On desktop, always show both panels
  const leftPanelVisible = isMobile ? showLeftPanel : true;

  return {
    isMobile,
    showLeftPanel,
    leftPanelVisible,
    toggleLeftPanel,
    hideLeftPanel,
    showLeftPanelFn
  };
}