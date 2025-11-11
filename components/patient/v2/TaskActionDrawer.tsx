import {
  Calendar,
  IndianRupee,
  XCircle,
  MessageSquareWarning,
  ClipboardList,
  CalendarX,
  CalendarClock,
  Search,
  CheckCircle,
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";

interface TaskActionDrawerProps {
  open: boolean;
  onClose: () => void;
  taskTitle: string;
  onActionSelect: (
    action:
      | "schedule"
      | "bill"
      | "declined"
      | "negative-feedback"
      | "follow-up"
      | "reschedule"
      | "cancel"
      | "complete-appointment"
  ) => void;
}

export function TaskActionDrawer({
  open,
  onClose,
  taskTitle,
  onActionSelect,
}: TaskActionDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleActionClick = (
    action:
      | "schedule"
      | "bill"
      | "declined"
      | "negative-feedback"
      | "follow-up"
      | "reschedule"
      | "cancel"
      | "complete-appointment"
  ) => {
    onActionSelect(action);
    // Don't close here - let parent handle closing after opening the specific action drawer
  };

  // Define all actions with metadata
  const actions = useMemo(
    () => [
      {
        id: "schedule" as const,
        title: "Schedule Appointment",
        description: "Set date and time for this task",
        icon: Calendar,
        borderColor: "border-[#13538a]/20",
        hoverBorderColor: "hover:border-[#13538a]",
        hoverBgColor: "hover:bg-[#13538a]/5",
        iconBgColor: "bg-[#13538a]/10",
        iconColor: "text-[#13538a]",
        hoverIconBgColor: "group-hover:bg-[#13538a]",
        hoverTitleColor: "group-hover:text-[#13538a]",
        searchTerms: "schedule task appointment set time date",
      },
      {
        id: "reschedule" as const,
        title: "Reschedule Appointment",
        description: "Change the scheduled date and time",
        icon: CalendarClock,
        borderColor: "border-blue-600/20",
        hoverBorderColor: "hover:border-blue-600",
        hoverBgColor: "hover:bg-blue-50/50",
        iconBgColor: "bg-blue-100",
        iconColor: "text-blue-600",
        hoverIconBgColor: "group-hover:bg-blue-600",
        hoverTitleColor: "group-hover:text-blue-600",
        searchTerms: "reschedule change modify update time date",
      },
      {
        id: "complete-appointment" as const,
        title: "Complete Appointment",
        description: "Mark appointment as visited",
        icon: CheckCircle,
        borderColor: "border-teal-600/20",
        hoverBorderColor: "hover:border-teal-600",
        hoverBgColor: "hover:bg-teal-50/50",
        iconBgColor: "bg-teal-100",
        iconColor: "text-teal-600",
        hoverIconBgColor: "group-hover:bg-teal-600",
        hoverTitleColor: "group-hover:text-teal-600",
        searchTerms: "complete appointment visited finish done mark attended",
      },
      {
        id: "follow-up" as const,
        title: "Follow Up",
        description: "Schedule follow-up for this patient",
        icon: ClipboardList,
        borderColor: "border-purple-600/20",
        hoverBorderColor: "hover:border-purple-600",
        hoverBgColor: "hover:bg-purple-50/50",
        iconBgColor: "bg-purple-100",
        iconColor: "text-purple-600",
        hoverIconBgColor: "group-hover:bg-purple-600",
        hoverTitleColor: "group-hover:text-purple-600",
        searchTerms: "follow up followup check patient reminder",
      },
      // {
      //   id: "bill" as const,
      //   title: "Bill Task",
      //   description: "Create billing for this task",
      //   icon: IndianRupee,
      //   borderColor: "border-emerald-600/20",
      //   hoverBorderColor: "hover:border-emerald-600",
      //   hoverBgColor: "hover:bg-emerald-50/50",
      //   iconBgColor: "bg-emerald-100",
      //   iconColor: "text-emerald-600",
      //   hoverIconBgColor: "group-hover:bg-emerald-600",
      //   hoverTitleColor: "group-hover:text-emerald-600",
      //   searchTerms: "bill billing payment invoice charge money",
      // },
      {
        id: "cancel" as const,
        title: "Cancel Appointment",
        description: "Cancel this scheduled Appointment",
        icon: CalendarX,
        borderColor: "border-orange-600/20",
        hoverBorderColor: "hover:border-orange-600",
        hoverBgColor: "hover:bg-orange-50/50",
        iconBgColor: "bg-orange-100",
        iconColor: "text-orange-600",
        hoverIconBgColor: "group-hover:bg-orange-600",
        hoverTitleColor: "group-hover:text-orange-600",
        searchTerms: "cancel remove delete abort task",
      },
      // {
      //   id: 'declined' as const,
      //   title: 'Mark as Declined',
      //   description: 'Patient declined this task',
      //   icon: XCircle,
      //   borderColor: 'border-red-500/20',
      //   hoverBorderColor: 'hover:border-red-500',
      //   hoverBgColor: 'hover:bg-red-50/50',
      //   iconBgColor: 'bg-red-100',
      //   iconColor: 'text-red-500',
      //   hoverIconBgColor: 'group-hover:bg-red-500',
      //   hoverTitleColor: 'group-hover:text-red-500',
      //   searchTerms: 'declined reject refused deny patient'
      // },
      // {
      //   id: "negative-feedback" as const,
      //   title: "Negative Feedback",
      //   description: "Report concerns or issues",
      //   icon: MessageSquareWarning,
      //   borderColor: "border-amber-600/20",
      //   hoverBorderColor: "hover:border-amber-600",
      //   hoverBgColor: "hover:bg-amber-50/50",
      //   iconBgColor: "bg-amber-100",
      //   iconColor: "text-amber-600",
      //   hoverIconBgColor: "group-hover:bg-amber-600",
      //   hoverTitleColor: "group-hover:text-amber-600",
      //   searchTerms: "negative feedback complaint issue problem concern report",
      // }
    ],
    []
  );

  // Filter actions based on search query
  const filteredActions = useMemo(() => {
    if (!searchQuery.trim()) return actions;

    const query = searchQuery.toLowerCase();
    return actions.filter(
      (action) =>
        action.searchTerms.toLowerCase().includes(query) ||
        action.title.toLowerCase().includes(query) ||
        action.description.toLowerCase().includes(query)
    );
  }, [searchQuery, actions]);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md p-0 flex flex-col max-w-full"
        closeClassName="text-white hover:text-white"
        closeIconClassName="text-white"
      >
        {/* Header */}
        <div className="px-4 md:px-6 py-4 md:py-5 bg-[#13538a]">
          <h2 className="text-base md:text-lg text-white">Select Action</h2>
          <p className="text-xs md:text-sm text-white/80 mt-1 line-clamp-2">
            {taskTitle}
          </p>
        </div>

        {/* Search Bar */}
        <div className="px-4 md:px-6 pt-4 md:pt-5 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="text"
              placeholder="Search actions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 w-full"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6">
          {filteredActions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-500 text-sm">No actions found</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2 md:gap-3">
              {filteredActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => handleActionClick(action.id)}
                    className={`aspect-square p-1.5 md:p-2 bg-white border-2 ${action.borderColor} rounded-lg ${action.hoverBorderColor} ${action.hoverBgColor} transition-all group flex flex-col items-center justify-center text-center`}
                  >
                    <div
                      className={`w-6 h-6 md:w-8 md:h-8 ${action.iconBgColor} rounded-md flex items-center justify-center ${action.hoverIconBgColor} transition-colors mb-1 md:mb-1.5`}
                    >
                      <Icon
                        className={`w-3 h-3 md:w-4 md:h-4 ${action.iconColor} group-hover:text-white transition-colors`}
                      />
                    </div>
                    <h3
                      className={`text-[10px] md:text-[12px] font-medium text-slate-900 ${action.hoverTitleColor} transition-colors mb-0.5 leading-tight`}
                    >
                      {action.title}
                    </h3>
                    <p className="text-[10px] md:text-[12px] text-slate-500 line-clamp-2 leading-tight">
                      {action.description}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t px-4 md:px-6 py-3 md:py-4 bg-slate-50">
          <Button variant="outline" onClick={onClose} className="w-full">
            Cancel
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
