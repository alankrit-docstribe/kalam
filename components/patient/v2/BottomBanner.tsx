import { X, MessageCircle, HelpCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BottomBanner() {
  return (
    <div className="bg-[#fef9e6] border-t border-[#f4e9b8] px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-[#d4a029] text-xl">✨</span>
        <span className="text-sm">Accept bookings from your customer easily!</span>
      </div>

      <div className="flex items-center gap-3">
        <Button size="sm" className="h-8 bg-[#0d8a92] hover:bg-[#0a6b72] text-white">
          <MessageCircle className="w-4 h-4 mr-2" />
          Chat with us
        </Button>
        
        <Button size="sm" variant="ghost" className="h-8">
          <HelpCircle className="w-4 h-4 mr-2" />
          Need Help?
        </Button>
        
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
          <MessageSquare className="w-4 h-4" />
        </Button>
        
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
