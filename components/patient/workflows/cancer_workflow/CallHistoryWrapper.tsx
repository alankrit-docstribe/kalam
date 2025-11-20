import { useState } from 'react';
import { CallHistory, CallEntry, TaskDetail } from '@/components/patient/workflows/gynae_workflow/CallHistoryV3';
import type { Patient } from '@/lib/types/patient.types';
import { Phone } from 'lucide-react';
import { CallInsightsPanel } from './CallInsightsPanel';

interface CallHistoryWrapperProps {
  patient: Patient;
}

export function CallHistoryWrapper({ patient }: CallHistoryWrapperProps) {
  const callInsights = patient.call_derived_analytics;
  const [activeView, setActiveView] = useState(callInsights ? 'insights' : 'history');

  // Helper function to get task details from selected actions
  const getTaskDetailsFromSelectedActions = (callMeta: any): { taskTitle: string; tasks: TaskDetail[] } => {
    // Ensure selected_actions is an array
    const selectedActionIds = Array.isArray(callMeta.selected_actions)
      ? callMeta.selected_actions
      : [];

    if (selectedActionIds.length === 0) {
      // Fallback to task_name if no selected_actions
      return {
        taskTitle: callMeta.task_name || 'Unknown Task',
        tasks: []
      };
    }

    // Find matching tasks from patient.task_actions and collect their details
    const allTasks: TaskDetail[] = selectedActionIds
      .map((actionId: string) => {
        const task = patient.task_actions?.find(t => t.action_id === actionId);
        if (task && task.title && task.action_type) {
          return {
            title: task.title,
            actionType: task.action_type
          };
        }
        return null;
      })
      .filter((task): task is TaskDetail => task !== null);

    if (allTasks.length === 0) {
      return {
        taskTitle: callMeta.task_name || 'Unknown Task',
        tasks: []
      };
    }

    // Group tasks by action type and count them
    const tasksByType = new Map<string, TaskDetail[]>();
    allTasks.forEach(task => {
      const existing = tasksByType.get(task.actionType) || [];
      existing.push(task);
      tasksByType.set(task.actionType, existing);
    });

    // Create representative tasks with unique action types for display
    // Each task will represent its action type group
    const tasks: TaskDetail[] = Array.from(tasksByType.entries()).map(([actionType, tasksInType]) => ({
      title: tasksInType.map(t => t.title).join(', '),
      actionType: actionType,
      count: tasksInType.length
    } as TaskDetail));

    // Create a summary title
    const taskTitle = tasks
      .map(t => {
        const formattedType = t.actionType.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        return t.count && t.count > 1 ? `${formattedType} (${t.count})` : formattedType;
      })
      .join(', ');

    return {
      taskTitle,
      tasks
    };
  };

  // Format timestamp
  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Transform patient call_history data to CallEntry format
  const callEntries: CallEntry[] = (patient.call_history || [])
    .map((call: any) => {
      const callMeta = call.call_meta || call.meta_data || {};
      const taskDetails = getTaskDetailsFromSelectedActions(callMeta);

      return {
        id: call.id || call.call_id || '',
        tasks: taskDetails.tasks,
        taskTitle: taskDetails.taskTitle,
        contactName: call.updated_by?.name || 'Unknown Coordinator',
        timestamp: call.created_at ? formatTimestamp(call.created_at) : new Date().toLocaleDateString(),
        status: (call.call_status?.toLowerCase() === 'connected' ? 'connected' : 'not-connected') as 'connected' | 'not-connected',
        reason: formatCallReason(call.call_reason || ''),
        subReason: call.sub_reason || call.call_sub_reason ? formatCallReason(call.sub_reason || call.call_sub_reason) : undefined,
        remarks: call.remarks || 'No remarks provided',
        followUpDate: call.follow_up_date ? formatTimestamp(call.follow_up_date) : undefined,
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
          <div className="p-3 md:p-6">
            {callEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                <Phone className="w-12 h-12 mb-3 text-slate-300" />
                <p>No call history available</p>
              </div>
            ) : (
              <CallHistory callData={callEntries} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
