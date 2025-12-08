import { useState } from "react";
import { Phone, User, Calendar, Clock, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export type CallStatus = "connected" | "not-connected";

export interface TaskDetail {
  title: string;
  actionType: string;
  count?: number;
}

export interface CallEntry {
  id: string;
  tasks: TaskDetail[]; // Array of task action types with counts
  taskTitle: string; // Fallback title
  contactName: string;
  timestamp: string;
  status: CallStatus;
  reason: string;
  subReason?: string;
  remarks: string;
  followUpDate?: string;
  rescheduledDate?: string;
}

interface CallHistoryProps {
  callData?: CallEntry[];
}

export function CallHistory({ callData = [] }: CallHistoryProps) {
  // Helper to format action type
  const formatActionType = (actionType: string): string => {
    return actionType
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Get badge color based on action type
  const getActionTypeBadgeColor = (actionType: string): string => {
    const type = actionType.toLowerCase();
    if (type.includes("ip_admission"))
      return "bg-purple-100 text-purple-700 hover:bg-purple-100";
    if (type.includes("follow_up"))
      return "bg-blue-100 text-blue-700 hover:bg-blue-100";
    if (type.includes("medication"))
      return "bg-green-100 text-green-700 hover:bg-green-100";
    if (type.includes("obstetrics"))
      return "bg-pink-100 text-pink-700 hover:bg-pink-100";
    if (type.includes("investigation"))
      return "bg-orange-100 text-orange-700 hover:bg-orange-100";
    if (type.includes("procedure"))
      return "bg-indigo-100 text-indigo-700 hover:bg-indigo-100";
    return "bg-gray-100 text-gray-700 hover:bg-gray-100";
  };

  // Parse rescheduled appointment info from remarks (UI only)
  const parseRescheduledInfo = (remarks: string) => {
    const rescheduledPattern = /Rescheduled appointment to (.+?)\. Reason: (.+?)\. Remarks: (.+)/;
    const match = remarks.match(rescheduledPattern);

    if (match) {
      return {
        isRescheduled: true,
        newDate: match[1],
        reason: match[2],
        actualRemarks: match[3]
      };
    }

    return {
      isRescheduled: false,
      actualRemarks: remarks
    };
  };

  return (
    <div className="space-y-4">
      {callData.map((call) => {
        // Parse rescheduled info for this call
        const rescheduledInfo = parseRescheduledInfo(call.remarks);

        return (
        <Card
          key={call.id}
          className="p-4 hover:shadow-lg transition-all duration-200 border-l-4"
          style={{
            borderLeftColor:
              call.status === "connected"
                ? "rgb(16, 185, 129)"
                : "rgb(239, 68, 68)",
          }}
        >
          {/* Header Row */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <div
                className={`p-1.5 rounded-lg ${
                  call.status === "connected" ? "bg-emerald-50" : "bg-red-50"
                }`}
              >
                <Phone
                  className={`w-4 h-4 ${
                    call.status === "connected"
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                />
              </div>
              {/* Display action type badges */}
              {call.tasks.length > 0 ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  {call.tasks.map((task, index) => (
                    <Badge
                      key={index}
                      className={`text-xs px-2 py-0.5 font-medium ${getActionTypeBadgeColor(
                        task.actionType
                      )}`}
                    >
                      {formatActionType(task.actionType)}
                      {task.count && task.count > 1 && (
                        <Popover>
                          <PopoverTrigger asChild>
                            <span className="ml-1 font-semibold cursor-pointer hover:underline inline-flex items-center gap-0.5">
                              ({task.count})
                              <ChevronDown className="w-3 h-3" />
                            </span>
                          </PopoverTrigger>
                          <PopoverContent className="w-80">
                            <div className="space-y-2">
                              <h4 className="font-semibold text-sm">
                                Task Titles:
                              </h4>
                              <ul className="list-disc list-inside space-y-1 text-xs">
                                {task.title.split(", ").map((title, idx) => (
                                  <li key={idx} className="text-slate-700">
                                    {title}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </PopoverContent>
                        </Popover>
                      )}
                    </Badge>
                  ))}
                </div>
              ) : (
                <span
                  className={`text-sm ${
                    call.status === "connected"
                      ? "text-emerald-700"
                      : "text-red-700"
                  }`}
                >
                  {call.taskTitle}
                </span>
              )}
            </div>
            {call.status === "connected" ? (
              <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white text-xs">
                Connected
              </Badge>
            ) : (
              <Badge variant="destructive" className="text-xs">
                Not Connected
              </Badge>
            )}
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-4 gap-4 -mt-4">
            {/* Contact & Date Info */}
            <div className="space-y-3">
              <div>
                <div className="text-slate-500 text-[10px] mb-0.5">
                  Care Coordinator
                </div>
                <div className="flex items-center gap-1.5 text-slate-900">
                  <User className="w-3 h-3 text-slate-400" />
                  <span className="text-xs">{call.contactName}</span>
                </div>
              </div>
              <div>
                <div className="text-slate-500 text-[10px] mb-0.5">
                  Call Date
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 bg-slate-50 p-1.5 rounded-lg">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span className="text-xs">{call.timestamp}</span>
                </div>
              </div>
              {(call.rescheduledDate || rescheduledInfo.isRescheduled) && (
                <div>
                  <div className="text-slate-500 text-[10px] mb-0.5">
                    Rescheduled Date
                  </div>
                  <div className="flex items-center gap-1.5 bg-amber-50 p-1.5 rounded-lg">
                    <Calendar className="w-3 h-3 text-amber-600" />
                    <span className="text-amber-700 text-xs font-semibold">
                      {rescheduledInfo.isRescheduled
                        ? rescheduledInfo.newDate
                        : call.rescheduledDate}
                    </span>
                  </div>
                </div>
              )}
              {call.followUpDate && (
                <div>
                  <div className="text-slate-500 text-[10px] mb-0.5">
                    Follow Up Date
                  </div>
                  <div className="flex items-center gap-1.5 bg-blue-50 p-1.5 rounded-lg">
                    <Calendar className="w-3 h-3 text-blue-600" />
                    <span className="text-blue-700 text-xs">
                      {call.followUpDate}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Reason */}
            <div className="space-y-2">
              <div>
                <div className="text-slate-500 text-[10px] mb-0.5">Reason</div>
                <div className="text-slate-900 text-xs font-semibold bg-slate-100 px-2 py-1 rounded">
                  {rescheduledInfo.isRescheduled
                    ? `Rescheduled appointment to ${rescheduledInfo.newDate}. Reason: ${rescheduledInfo.reason}`
                    : call.reason}
                </div>
              </div>
              {call.subReason && (
                <div>
                  <div className="text-slate-500 text-[10px] mb-0.5">
                    Sub-reason
                  </div>
                  <div className="text-slate-700 text-xs font-medium bg-slate-50 px-2 py-1 rounded">
                    {call.subReason}
                  </div>
                </div>
              )}
            </div>

            {/* Remarks - Takes 2 columns */}
            <div className="col-span-2">
              <div className="text-slate-500 text-[10px] mb-0.5">Remarks</div>
              <div className="text-slate-700 text-xs bg-slate-50 p-2 rounded-lg break-words">
                {rescheduledInfo.actualRemarks}
              </div>
            </div>
          </div>
        </Card>
        );
      })}
    </div>
  );
}
