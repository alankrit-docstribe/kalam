import { Phone, Clock, Calendar, User, FileText, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Patient } from "@/lib/types/patient.types";

interface CallMeta {
  action: string;
  task_id: string;
  call_type: string;
  task_name: string;
  agent_name: string;
  call_duration: string;
  entity_type?: string;
  booking_date?: string;
  selected_actions?: string[];
}

interface CallHistoryItem {
  id: string;
  call_status: string;
  call_reason: string;
  remarks: string;
  follow_up_date: string | null;
  created_at: string;
  updated_at: string;
  call_meta: CallMeta;
  patient_relation: string | null;
  updated_by: string | null;
  workflow_type: string;
  sub_reason: string;
}

interface CallHistoryProps {
  patient: Patient;
}

export function CallHistory({ patient }: CallHistoryProps) {
  type PatientCallHistory = Patient["call_history"][number];
  type ExtendedCallHistory = PatientCallHistory & {
    id?: string;
    call_meta?: Partial<CallMeta>;
    workflow_type?: string;
    sub_reason?: string;
    patient_relation?: string | null;
    updated_by?: string | null;
  };

  const toOptionalString = (value: unknown): string | undefined => {
    if (value === undefined || value === null) {
      return undefined;
    }
    return typeof value === "string" ? value : String(value);
  };

  const toStringOrDefault = (value: unknown, fallback: string): string => toOptionalString(value) ?? fallback;

  const buildCallMeta = (source: Partial<CallMeta> | undefined): CallMeta => {
    return {
      action: toStringOrDefault(source?.action, "unknown"),
      task_id: toStringOrDefault(source?.task_id, ""),
      call_type: toStringOrDefault(source?.call_type, ""),
      task_name: toStringOrDefault(source?.task_name, ""),
      agent_name: toStringOrDefault(source?.agent_name, ""),
      call_duration: toStringOrDefault(source?.call_duration, ""),
      entity_type: toOptionalString(source?.entity_type),
      booking_date: toOptionalString(source?.booking_date),
      selected_actions: Array.isArray(source?.selected_actions) ? source.selected_actions : undefined,
    };
  };

  // Extract call history from patient data
  // Map the API response structure to our component's expected structure
  const callHistoryData: CallHistoryItem[] = (patient.call_history ?? []).map((record) => {
    const call = record as ExtendedCallHistory;
    const rawMeta = (call.call_meta ?? call.meta_data) as Partial<CallMeta> | undefined;

    return {
      id: (call.id ?? call.call_id ?? "") as string,
      call_status: call.call_status ?? "",
      call_reason: call.call_reason ?? "",
      remarks: call.remarks ?? "",
      follow_up_date: call.follow_up_date ?? null,
      created_at: call.created_at ?? "",
      updated_at: call.updated_at ?? "",
      call_meta: buildCallMeta(rawMeta),
      patient_relation: call.patient_relation ?? null,
      updated_by: call.updated_by ?? null,
      workflow_type: call.workflow_type ?? "",
      sub_reason: call.sub_reason ?? call.call_sub_reason ?? "",
    };
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCallReason = (reason: string) => {
    return reason
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'not_connected':
        return 'bg-red-100 text-red-800';
      case 'busy':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'follow-up':
        return 'bg-blue-100 text-blue-800';
      case 'bill':
        return 'bg-green-100 text-green-800';
      case 'delete':
        return 'bg-red-100 text-red-800';
      case 'schedule':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  // Helper function to format task type to title case and remove underscores
  const formatTaskType = (taskType: string): string => {
    return taskType
      .replace(/_/g, ' ')
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Get task types from selected actions
  const getTaskTypesDisplay = (call: CallHistoryItem): string => {
    const selectedActionIds = call.call_meta.selected_actions || [];

    if (selectedActionIds.length === 0) {
      // Fallback to task_name if no selected_actions
      return call.call_meta.task_name || 'N/A';
    }

    // Find matching tasks and group by type
    const taskTypeMap = new Map<string, number>();

    selectedActionIds.forEach(actionId => {
      const task = patient.task_actions?.find(t => t.action_id === actionId);
      if (task && task.action_type) {
        const taskType = task.action_type;
        // Filter out medication
        if (taskType.toLowerCase() !== 'medication') {
          taskTypeMap.set(taskType, (taskTypeMap.get(taskType) || 0) + 1);
        }
      }
    });

    if (taskTypeMap.size === 0) {
      return call.call_meta.task_name || 'N/A';
    }

    // Format as "Task Type (count), Task Type (count)"
    return Array.from(taskTypeMap.entries())
      .map(([type, count]) => `${formatTaskType(type)}${count > 1 ? ` (${count})` : ''}`)
      .join(', ');
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-3 md:p-6 space-y-4">
        {callHistoryData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Phone className="w-12 h-12 mb-3 text-slate-300" />
            <p>No call history available</p>
          </div>
        ) : (
          callHistoryData.map((call) => (
            <div
              key={call.id}
              className="bg-white border rounded-lg p-3 md:p-4 space-y-3 hover:shadow-md transition-shadow"
            >
              {/* Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-[#13538a] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`${getStatusBadgeColor(call.call_status)} text-xs`}>
                        {formatCallReason(call.call_status)}
                      </Badge>
                      <Badge className={`${getActionBadgeColor(call.call_meta.action)} text-xs`}>
                        {formatCallReason(call.call_meta.action)}
                      </Badge>
                    </div>
                  </div>
                </div>
                <span className="text-xs text-slate-500 whitespace-nowrap">
                  {formatDate(call.created_at)}
                </span>
              </div>

              {/* Call Reason */}
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-slate-500">Reason: </span>
                  <span className="text-sm">{formatCallReason(call.call_reason)}</span>
                  {call.sub_reason && (
                    <span className="text-xs text-slate-500 ml-1">
                      ({formatCallReason(call.sub_reason)})
                    </span>
                  )}
                </div>
              </div>

              {/* Task Types */}
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-slate-500">Task Types: </span>
                  <span className="text-sm">{getTaskTypesDisplay(call)}</span>
                </div>
              </div>

              {/* Agent and Duration */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-sm">{call.call_meta.agent_name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="text-sm">{call.call_meta.call_duration}</span>
                </div>
                <Badge variant="outline" className="text-xs w-fit">
                  {call.call_meta.call_type}
                </Badge>
              </div>

              {/* Remarks */}
              {call.remarks && (
                <div className="bg-slate-50 rounded p-2 md:p-3">
                  <p className="text-xs text-slate-500 mb-1">Remarks:</p>
                  <p className="text-sm">{call.remarks}</p>
                </div>
              )}

              {/* Follow-up Date */}
              {call.follow_up_date && (
                <div className="flex items-center gap-2 bg-blue-50 rounded p-2">
                  <Calendar className="w-4 h-4 text-[#13538a] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-[#13538a]">Follow-up: </span>
                    <span className="text-sm text-[#13538a]">
                      {formatDate(call.follow_up_date)}
                    </span>
                  </div>
                </div>
              )}

              {/* Booking Date */}
              {call.call_meta.booking_date && (
                <div className="flex items-center gap-2 bg-green-50 rounded p-2">
                  <Calendar className="w-4 h-4 text-green-700 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-green-700">Booking: </span>
                    <span className="text-sm text-green-700">
                      {formatDate(call.call_meta.booking_date)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
