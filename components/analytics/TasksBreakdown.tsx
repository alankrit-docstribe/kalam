'use client'

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface TasksBreakdownProps {
  tasks: Array<{
    task_type_code: string;
    total_tasks: number;
    by_status: Record<string, number>;
  }>;
}

export function TasksBreakdown({ tasks }: TasksBreakdownProps) {
  const formatTaskName = (code: string) => {
    return code
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const sortedTasks = [...tasks].sort((a, b) => b.total_tasks - a.total_tasks);

  return (
    <Card className="p-4">
      <div className="mb-3">
        <h2 className="text-base font-semibold text-slate-900">Tasks by Type</h2>
        <p className="text-slate-600 text-xs mt-1">Breakdown of all task categories</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {sortedTasks.map((task, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-2.5 hover:border-slate-300 transition-colors">
            <div className="flex items-start justify-between mb-1.5">
              <p className="text-sm text-slate-900">{formatTaskName(task.task_type_code)}</p>
              <p className="text-lg font-semibold text-slate-900">{task.total_tasks}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {task.by_status.pending && (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
                  Pending: {task.by_status.pending}
                </Badge>
              )}
              {task.by_status.scheduled && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                  Scheduled: {task.by_status.scheduled}
                </Badge>
              )}
              {task.by_status.completed && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                  Completed: {task.by_status.completed}
                </Badge>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
