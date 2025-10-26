import { NotificationBadge } from "@/components/ui/notification-badge";
import { FileText, Phone, Clock, Pill } from "lucide-react";
import { useState } from "react";

interface FloatingActionButtonsProps {
  onPrescriptionClick?: () => void;
  onCallClick?: () => void;
  onHistoryClick?: () => void;
  isPrescriptionActive?: boolean;
  callHistoryCount?: number;
}

export function FloatingActionButtons({ 
  onPrescriptionClick, 
  onCallClick, 
  onHistoryClick,
  isPrescriptionActive = false,
  callHistoryCount = 0
}: FloatingActionButtonsProps) {
  const [activeButton, setActiveButton] = useState<string | null>(null);

  const handlePrescriptionClick = () => {
    setActiveButton('prescription');
    onPrescriptionClick?.();
    setTimeout(() => setActiveButton(null), 200);
  };

  const handleCallClick = () => {
    setActiveButton('call');
    onCallClick?.();
    setTimeout(() => setActiveButton(null), 200);
  };

  const handleHistoryClick = () => {
    setActiveButton('history');
    onHistoryClick?.();
    setTimeout(() => setActiveButton(null), 200);
  };

  return (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 md:hidden">
      <div 
        className="flex items-center gap-1 rounded-full px-2 py-2"
        style={{
          background: 'linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%)',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
          border: '1px solid rgba(0, 0, 0, 0.1)'
        }}
      >
        {/* Prescription Button */}
        <button
          onClick={handlePrescriptionClick}
          className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 ${
            activeButton === 'prescription' ? 'scale-95' : 'active:scale-95'
          }`}
          style={{
            background: isPrescriptionActive 
              ? 'linear-gradient(135deg, #5568d3 0%, #3f51b5 100%)'
              : activeButton === 'prescription'
                ? 'linear-gradient(135deg, #364399 0%, #2a3580 100%)'
                : 'linear-gradient(135deg, #5568d3 0%, #3f51b5 100%)',
            boxShadow: activeButton === 'prescription'
              ? 'inset 0 2px 4px rgba(0, 0, 0, 0.25)'
              : '0 2px 6px rgba(63, 81, 181, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            opacity: isPrescriptionActive ? 1 : 0.95
          }}
        >
          <div className="relative flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" strokeWidth={2.5} />
            <Pill className="w-2 h-2 absolute -bottom-0.5 -right-0.5 text-white" strokeWidth={2.5} />
          </div>
          {isPrescriptionActive && (
            <div 
              className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 rounded-full bg-green-400"
              style={{
                boxShadow: '0 0 4px rgba(74, 222, 128, 0.8)'
              }}
            />
          )}
        </button>

        {/* Vertical Divider */}
        <div 
          className="w-px h-6"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.12) 50%, transparent 100%)'
          }}
        />

        {/* Call Button */}
        <button
          onClick={handleCallClick}
          className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 ${
            activeButton === 'call' ? 'scale-95' : 'active:scale-95'
          }`}
          style={{
            background: activeButton === 'call'
              ? 'linear-gradient(135deg, #0e4167 0%, #0a2f4d 100%)'
              : 'linear-gradient(135deg, #1a6b9e 0%, #13538a 100%)',
            boxShadow: activeButton === 'call'
              ? 'inset 0 2px 4px rgba(0, 0, 0, 0.25)'
              : '0 2px 6px rgba(19, 83, 138, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            opacity: 0.95
          }}
        >
          <Phone className="w-4 h-4 text-white" strokeWidth={2.5} />
        </button>

        {/* Vertical Divider */}
        <div 
          className="w-px h-6"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.12) 50%, transparent 100%)'
          }}
        />

        {/* Call History Button */}
        <div className="relative">
          <button
            onClick={handleHistoryClick}
            className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-150 ${
              activeButton === 'history' ? 'scale-95' : 'active:scale-95'
            }`}
            style={{
              background: activeButton === 'history'
                ? 'linear-gradient(135deg, #0e4167 0%, #0a2f4d 100%)'
                : 'linear-gradient(135deg, #1a6b9e 0%, #13538a 100%)',
              boxShadow: activeButton === 'history'
                ? 'inset 0 2px 4px rgba(0, 0, 0, 0.25)'
                : '0 2px 6px rgba(19, 83, 138, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              opacity: 0.95
            }}
          >
            <Clock className="w-4 h-4 text-white" strokeWidth={2.5} />
          </button>
          {/* Notification Badge */}
          {callHistoryCount > 0 && (
            <NotificationBadge 
              count={callHistoryCount}
              color="blue"
              size="sm"
            />
          )}
        </div>
      </div>

      {/* Status tooltip - Only for prescription toggle */}
      {(activeButton === 'prescription' || isPrescriptionActive) && (
        <div className="absolute -top-11 left-1/2 transform -translate-x-1/2 transition-all duration-200">
          <div 
            className="px-2.5 py-1 rounded-md shadow-lg whitespace-nowrap text-white text-xs"
            style={{
              background: 'linear-gradient(135deg, rgba(31, 41, 55, 0.96) 0%, rgba(17, 24, 39, 0.96) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            {isPrescriptionActive ? 'Hide Rx' : 'Show Rx'}
            <div 
              className="absolute top-full left-1/2 transform -translate-x-1/2"
              style={{
                width: 0,
                height: 0,
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderTop: '4px solid rgba(31, 41, 55, 0.96)'
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}