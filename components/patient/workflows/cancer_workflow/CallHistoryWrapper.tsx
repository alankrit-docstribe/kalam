import { useState } from 'react';
import { CallLogCard, CallLogEntry, CallStatus } from './CallHistoryV2';
import type { Patient } from '@/lib/types/patient.types';
import { Phone } from 'lucide-react';
import { CallInsightsPanel } from './CallInsightsPanel';

interface CallHistoryWrapperProps {
  patient: Patient;
}

export function CallHistoryWrapper({ patient }: CallHistoryWrapperProps) {
  const callInsights = patient.call_derived_analytics;
  const [activeView, setActiveView] = useState(callInsights ? 'insights' : 'history');

  // Transform patient call_history data to CallLogEntry format
  const callLogEntries: CallLogEntry[] = (patient.call_history || [])
    .map((call: any) => {
      const callMeta = call.call_meta || call.meta_data || {};

      return {
        id: call.id || call.call_id || '',
        taskTitle: callMeta.task_name || 'Unknown Task',
        performedBy: callMeta.agent_name || 'Unknown Coordinator',
        status: (call.call_status?.toLowerCase() === 'connected' ? 'connected' : 'not-connected') as CallStatus,
        reason: formatCallReason(call.call_reason || ''),
        subReason: call.sub_reason || call.call_sub_reason ? formatCallReason(call.sub_reason || call.call_sub_reason) : undefined,
        remarks: call.remarks || 'No remarks provided',
        followUpDate: call.follow_up_date || undefined,
        timestamp: call.created_at || new Date().toISOString(),
      };
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Format call reason from snake_case to Title Case
  function formatCallReason(reason: string): string {
    return reason
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  const subTabs = [
    callInsights ? { key: 'insights', label: 'Call Insights' } : null,
    { key: 'history', label: 'Call History' }
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {subTabs.length > 1 && (
        <div className="bg-white border-b px-3 md:px-6">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {subTabs.map((tab) => {
              const isActive = activeView === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveView(tab.key)}
                  className={`py-3 px-2 md:px-4 text-xs md:text-sm relative transition-all duration-300 whitespace-nowrap ${
                    isActive ? 'text-[#13538a]' : 'text-slate-600 hover:text-[#13538a]'
                  }`}
                >
                  <span className="relative z-10">{tab.label}</span>
                  <div
                    className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#13538a] transition-all ${
                      isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {activeView === 'insights' && callInsights && (
          <CallInsightsPanel callInsights={callInsights} />
        )}

        {activeView === 'history' && (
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
        )}
      </div>
    </div>
  );
}
