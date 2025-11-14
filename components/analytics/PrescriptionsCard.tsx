'use client'

import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { CheckCircle2, XCircle } from "lucide-react";

interface PrescriptionsCardProps {
  prescriptions: {
    failed: number;
    completed: number;
    total: number;
  };
}

export function PrescriptionsCard({ prescriptions }: PrescriptionsCardProps) {
  const data = [
    { name: 'Completed', value: prescriptions.completed, color: '#10B981' },
    { name: 'Failed', value: prescriptions.failed, color: '#EF4444' }
  ];

  const successRate = Math.round((prescriptions.completed / prescriptions.total) * 100);

  return (
    <Card className="p-5">
      <div className="mb-4">
        <h2 className="text-xl text-slate-900">Prescription Status</h2>
        <p className="text-slate-600 text-sm mt-1">Success rate overview</p>
      </div>

      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between p-2.5 bg-green-50 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <div>
              <p className="text-xs text-slate-600">Completed</p>
              <p className="text-lg text-slate-900">{prescriptions.completed}</p>
            </div>
          </div>
          <span className="text-green-600">{successRate}%</span>
        </div>

        <div className="flex items-center justify-between p-2.5 bg-red-50 rounded-lg">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-red-600" />
            <div>
              <p className="text-xs text-slate-600">Failed</p>
              <p className="text-lg text-slate-900">{prescriptions.failed}</p>
            </div>
          </div>
          <span className="text-red-600">{Math.round((prescriptions.failed / prescriptions.total) * 100)}%</span>
        </div>

        <div className="pt-3 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Total Prescriptions</span>
            <span className="text-lg text-slate-900">{prescriptions.total}</span>
          </div>
        </div>
      </div>
    </Card>
  );
}