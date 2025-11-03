import { Calendar, DollarSign, XCircle, MessageSquareWarning, ClipboardList } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface TaskActionDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onActionSelect: (action: 'schedule' | 'bill' | 'declined' | 'negative-feedback' | 'follow-up') => void;
}

export function TaskActionDrawer({ 
  open, 
  onClose, 
  taskTitle,
  onActionSelect 
}: TaskActionDrawerProps) {
  
  const handleActionClick = (action: 'schedule' | 'bill' | 'declined' | 'negative-feedback' | 'follow-up') => {
    onActionSelect(action);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col max-w-full">
        {/* Header */}
        <div className="px-4 md:px-6 py-4 md:py-5 bg-[#13538a]">
          <h2 className="text-base md:text-lg text-white">Select Action</h2>
          <p className="text-xs md:text-sm text-white/80 mt-1 line-clamp-2">
            {taskTitle}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 md:py-8">
          <div className="space-y-3 md:space-y-4">
            {/* Schedule Action */}
            <button
              onClick={() => handleActionClick('schedule')}
              className="w-full p-4 md:p-5 bg-white border-2 border-[#13538a]/20 rounded-xl hover:border-[#13538a] hover:bg-[#13538a]/5 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-[#13538a]/10 rounded-xl flex items-center justify-center group-hover:bg-[#13538a] transition-colors">
                  <Calendar className="w-6 h-6 md:w-7 md:h-7 text-[#13538a] group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm md:text-base text-slate-900 group-hover:text-[#13538a] transition-colors">
                    Schedule Task
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                    Set date and time for this task
                  </p>
                </div>
              </div>
            </button>

            {/* Bill Action */}
            <button
              onClick={() => handleActionClick('bill')}
              className="w-full p-4 md:p-5 bg-white border-2 border-emerald-600/20 rounded-xl hover:border-emerald-600 hover:bg-emerald-50/50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-600 transition-colors">
                  <DollarSign className="w-6 h-6 md:w-7 md:h-7 text-emerald-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm md:text-base text-slate-900 group-hover:text-emerald-600 transition-colors">
                    Bill Task
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                    Create billing for this task
                  </p>
                </div>
              </div>
            </button>

            {/* Declined Action */}
            <button
              onClick={() => handleActionClick('declined')}
              className="w-full p-4 md:p-5 bg-white border-2 border-red-500/20 rounded-xl hover:border-red-500 hover:bg-red-50/50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-red-100 rounded-xl flex items-center justify-center group-hover:bg-red-500 transition-colors">
                  <XCircle className="w-6 h-6 md:w-7 md:h-7 text-red-500 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm md:text-base text-slate-900 group-hover:text-red-500 transition-colors">
                    Mark as Declined
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                    Patient declined this task
                  </p>
                </div>
              </div>
            </button>

            {/* Follow Up Action */}
            <button
              onClick={() => handleActionClick('follow-up')}
              className="w-full p-4 md:p-5 bg-white border-2 border-purple-600/20 rounded-xl hover:border-purple-600 hover:bg-purple-50/50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                  <ClipboardList className="w-6 h-6 md:w-7 md:h-7 text-purple-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm md:text-base text-slate-900 group-hover:text-purple-600 transition-colors">
                    Follow Up
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                    Schedule follow-up for this patient
                  </p>
                </div>
              </div>
            </button>

            {/* Negative Feedback Action */}
            <button
              onClick={() => handleActionClick('negative-feedback')}
              className="w-full p-4 md:p-5 bg-white border-2 border-amber-600/20 rounded-xl hover:border-amber-600 hover:bg-amber-50/50 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-amber-600 transition-colors">
                  <MessageSquareWarning className="w-6 h-6 md:w-7 md:h-7 text-amber-600 group-hover:text-white transition-colors" />
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-sm md:text-base text-slate-900 group-hover:text-amber-600 transition-colors">
                    Negative Feedback
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                    Report concerns or issues
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t px-4 md:px-6 py-3 md:py-4 bg-slate-50">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
