'use client'

import { Card } from "@/components/ui/card";
import { FileText, ClipboardList, Users, TrendingUp } from "lucide-react";

interface MetricsOverviewProps {
  prescriptions: {
    failed: number;
    completed: number;
    total: number;
  };
  tasks: Array<{
    total_tasks: number;
    by_status: Record<string, number>;
  }>;
  uploaders: Array<{
    uploads: number;
  }>;
}

export function MetricsOverview({ prescriptions, tasks, uploaders }: MetricsOverviewProps) {
  const totalTasks = tasks.reduce((sum, task) => sum + task.total_tasks, 0);
  const totalPending = tasks.reduce((sum, task) => sum + (task.by_status.pending || 0), 0);
  const totalUploads = uploaders.reduce((sum, uploader) => sum + uploader.uploads, 0);
  const successRate = Math.round((prescriptions.completed / prescriptions.total) * 100);

  const metrics = [
    {
      title: "Total Tasks",
      value: totalTasks,
      subtitle: `${totalPending} pending`,
      icon: ClipboardList,
      color: "bg-blue-500",
      trend: null
    },
    {
      title: "Prescriptions",
      value: prescriptions.total,
      subtitle: `${prescriptions.completed} completed`,
      icon: FileText,
      color: "bg-purple-500",
      trend: null
    },
    {
      title: "Success Rate",
      value: `${successRate}%`,
      subtitle: `${prescriptions.failed} failed`,
      icon: TrendingUp,
      color: "bg-green-500",
      trend: successRate >= 90 ? "positive" : "neutral"
    },
    {
      title: "Total Uploads",
      value: totalUploads,
      subtitle: `${uploaders.length} active uploaders`,
      icon: Users,
      color: "bg-indigo-500",
      trend: null
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      {metrics.map((metric, index) => (
        <Card key={index} className="p-3 hover:shadow-lg transition-shadow">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-slate-600 text-xs">{metric.title}</p>
              <h3 className="text-2xl mt-1 text-slate-900">{metric.value}</h3>
              <p className="text-slate-500 text-xs mt-0.5">{metric.subtitle}</p>
            </div>
            <div className={`${metric.color} p-2 rounded-lg`}>
              <metric.icon className="h-4 w-4 text-white" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
