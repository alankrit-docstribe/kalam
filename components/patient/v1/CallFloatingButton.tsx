import { Button } from "@/components/ui/button";
import { Phone } from "lucide-react";
import { useState } from "react";

interface CallFloatingButtonProps {
  phoneNumber?: string;
}

export function CallFloatingButton({ phoneNumber }: CallFloatingButtonProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handleCall = () => {
    setIsPressed(true);
    // Reset pressed state after animation
    setTimeout(() => setIsPressed(false), 200);
  };

  // Don't render if no phone number
  if (!phoneNumber) return null;

  return (
    <div className="fixed bottom-36 right-4 z-40 md:hidden">
      <a
        href={`tel:${phoneNumber}`}
        aria-label="Call patient"
      >
        <Button
          size="lg"
          onClick={handleCall}
          className={`h-14 w-14 rounded-full shadow-lg transition-all duration-200 ${
            isPressed ? 'scale-95' : 'hover:scale-105'
          } hover:shadow-xl`}
          style={{
            backgroundColor: isPressed ? "#059669" : "#10b981",
            color: "white"
          }}
          title="Call patient"
        >
          <Phone className="w-6 h-6" />
        </Button>
      </a>

      {/* Tooltip on press */}
      {isPressed && (
        <div className="absolute bottom-16 right-0 transition-all duration-200">
          <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
            Call Patient
            <div className="absolute top-full right-4 w-0 h-0 border-l-2 border-r-2 border-t-4 border-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
}
