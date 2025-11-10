import { CallLogCard, CallLogEntry } from './CallHistoryV2';
import type { Patient } from '@/lib/types/patient.types';
import { Phone } from 'lucide-react';

interface CallHistoryWrapperProps {
  patient: Patient;
}

export function CallHistoryWrapper({ patient }: CallHistoryWrapperProps) {
  // Transform patient call_history data to CallLogEntry format
  const callLogEntries: CallLogEntry[] = (patient.call_history || []).map((call: any) => {
    const callMeta = call.call_meta || call.meta_data || {};

    return {
      id: call.id || call.call_id || '',
      taskTitle: callMeta.task_name || 'Unknown Task',
      performedBy: callMeta.agent_name || 'Unknown Coordinator',
      status: call.call_status?.toLowerCase() === 'connected' ? 'connected' : 'not-connected',
      reason: formatCallReason(call.call_reason || ''),
      subReason: call.sub_reason || call.call_sub_reason ? formatCallReason(call.sub_reason || call.call_sub_reason) : undefined,
      remarks: call.remarks || 'No remarks provided',
      followUpDate: call.follow_up_date || undefined,
      timestamp: call.created_at || new Date().toISOString(),
    };
  });

  // Format call reason from snake_case to Title Case
  function formatCallReason(reason: string): string {
    return reason
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="p-3 md:p-6 space-y-4">
        {callLogEntries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-500">
            <Phone className="w-12 h-12 mb-3 text-slate-300" />
            <p>No call history available</p>
          </div>
        ) : (
          callLogEntries.map((entry) => (
            <CallLogCard key={entry.id} entry={entry} />
          ))
        )}
      </div>
    </div>
  );
}
