import { Phone, Calendar, User, MessageSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export type CallStatus = 'connected' | 'not-connected';

export interface TaskDetail {
  title: string;
  actionType: string;
  count?: number; // Number of tasks in this action type group
}

export interface CallLogEntry {
  id: string;
  taskTitle: string;
  tasks: TaskDetail[]; // Array of tasks with their titles and action types
  performedBy: string;
  status: CallStatus;
  reason: string;
  subReason?: string;
  remarks: string;
  followUpDate?: string;
  timestamp: string;
}

interface CallLogCardProps {
  entry: CallLogEntry;
}

export function CallLogCard({ entry }: CallLogCardProps) {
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

  const formatFollowUpDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true 
    });
  };

  const isConnected = entry.status === 'connected';

  // Helper to format action type
  const formatActionType = (actionType: string): string => {
    return actionType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  // Get badge color based on action type
  const getActionTypeBadgeColor = (actionType: string): string => {
    const type = actionType.toLowerCase();
    if (type.includes('ip_admission')) return 'bg-purple-100 text-purple-700';
    if (type.includes('follow_up')) return 'bg-blue-100 text-blue-700';
    if (type.includes('medication')) return 'bg-green-100 text-green-700';
    if (type.includes('obstetrics')) return 'bg-pink-100 text-pink-700';
    if (type.includes('investigation')) return 'bg-orange-100 text-orange-700';
    if (type.includes('procedure')) return 'bg-indigo-100 text-indigo-700';
    return 'bg-gray-100 text-gray-700';
  };

  return (
    <Card className="p-4 hover:border-gray-300 transition-colors duration-200 border-l-4"
          style={{ borderLeftColor: isConnected ? '#10b981' : '#ef4444' }}>
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column - Task & Coordinator Info */}
        <div className="col-span-5 space-y-2">
          {/* Task Details - Grouped by Action Type */}
          {entry.tasks.length > 0 ? (
            <div className="flex items-center gap-2 flex-wrap">
              <Phone className={`w-4 h-4 flex-shrink-0 ${isConnected ? 'text-emerald-600' : 'text-red-600'}`} />
              {entry.tasks.map((task, index) => (
                <Badge
                  key={index}
                  className={`text-xs px-2 py-0.5 font-medium ${getActionTypeBadgeColor(task.actionType)}`}
                  variant="secondary"
                >
                  {formatActionType(task.actionType)}
                  {task.count && task.count > 1 && (
                    <span className="ml-1 font-semibold">({task.count})</span>
                  )}
                </Badge>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Phone className={`w-4 h-4 ${isConnected ? 'text-emerald-600' : 'text-red-600'}`} />
              <h3 className="text-sm font-semibold text-gray-900">{entry.taskTitle}</h3>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="w-3.5 h-3.5 text-gray-400" />
            <span>{entry.performedBy}</span>
          </div>

          <div className="text-xs text-gray-500">
            {formatTimestamp(entry.timestamp)}
          </div>
        </div>

        {/* Middle Column - Call Details */}
        <div className="col-span-4 space-y-2">
          <div className="flex items-center gap-2">
            <Badge 
              variant={isConnected ? "default" : "destructive"}
              className={isConnected ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : "bg-red-100 text-red-700 hover:bg-red-100"}
            >
              {isConnected ? 'Connected' : 'Not Connected'}
            </Badge>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-gray-500">Reason</div>
            <div className="text-sm text-gray-900">{entry.reason}</div>
          </div>

          {entry.subReason && (
            <div className="space-y-1">
              <div className="text-xs text-gray-500">Sub-reason</div>
              <div className="text-sm text-gray-700">{entry.subReason}</div>
            </div>
          )}
        </div>

        {/* Right Column - Remarks & Follow-up */}
        <div className="col-span-3 space-y-2">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <MessageSquare className="w-3 h-3" />
              <span>Remarks</span>
            </div>
            <div className="text-sm text-gray-700 line-clamp-2">{entry.remarks}</div>
          </div>

          {entry.followUpDate && (
            <div className="pt-1">
              <div className="flex items-center gap-1.5 text-xs bg-blue-50 text-blue-700 px-2 py-1.5 rounded">
                <Calendar className="w-3 h-3" />
                <span>{formatFollowUpDate(entry.followUpDate)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
