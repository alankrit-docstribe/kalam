import { Phone, Clock, Calendar, User, FileText, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface CallMeta {
  action: string;
  task_id: string;
  call_type: string;
  task_name: string;
  agent_name: string;
  call_duration: string;
  entity_type?: string;
  booking_date?: string;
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

export function CallHistory() {
  // Mock data - replace with actual API call
  const callHistoryData: CallHistoryItem[] = [
    {
      id: "8367e659-d06f-4862-9ad1-a1f4bcd22909",
      call_status: "connected",
      call_reason: "needs_cost_help",
      remarks: "Test 1",
      follow_up_date: "2025-11-02T20:30:00+00:00",
      created_at: "2025-11-02T10:34:41.026370+00:00",
      updated_at: "2025-11-02T10:34:41.026370+00:00",
      call_meta: {
        action: "follow-up",
        task_id: "7282b638-72bb-4f6f-9ce3-87a833fc4ff2",
        call_type: "outbound",
        task_name: "Weekly RT review",
        agent_name: "Nurse Asha",
        call_duration: "7m 42s"
      },
      patient_relation: null,
      updated_by: null,
      workflow_type: "cancer_workflow",
      sub_reason: "nch_discount_asked"
    },
    {
      id: "6521bc2a-28de-4b17-9cc6-a10ee0036c26",
      call_status: "connected",
      call_reason: "not_advised",
      remarks: "test delete",
      follow_up_date: null,
      created_at: "2025-11-02T13:41:59.886802+00:00",
      updated_at: "2025-11-02T13:41:59.886802+00:00",
      call_meta: {
        action: "delete",
        task_id: "7282b638-72bb-4f6f-9ce3-87a833fc4ff2",
        call_type: "outbound",
        task_name: "Weekly RT review",
        agent_name: "Nurse Asha",
        entity_type: "task_item",
        call_duration: "7m 42s"
      },
      patient_relation: null,
      updated_by: null,
      workflow_type: "cancer_workflow",
      sub_reason: ""
    },
    {
      id: "a588e63e-9cd3-421d-99e0-30ee06111ca4",
      call_status: "connected",
      call_reason: "billed",
      remarks: "test 2",
      follow_up_date: null,
      created_at: "2025-11-02T13:50:55.009817+00:00",
      updated_at: "2025-11-02T13:50:55.009817+00:00",
      call_meta: {
        action: "bill",
        task_id: "7282b638-72bb-4f6f-9ce3-87a833fc4ff2",
        call_type: "outbound",
        task_name: "Weekly RT review",
        agent_name: "Nurse Asha",
        entity_type: "task_item",
        booking_date: "2025-11-03T18:30:00.000Z",
        call_duration: "7m 42s"
      },
      patient_relation: null,
      updated_by: null,
      workflow_type: "cancer_workflow",
      sub_reason: ""
    }
  ];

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

              {/* Task Name */}
              <div className="flex items-start gap-2">
                <FileText className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-slate-500">Task: </span>
                  <span className="text-sm">{call.call_meta.task_name}</span>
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
