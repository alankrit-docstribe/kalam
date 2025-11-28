'use client'

import React, { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Phone, Users, CheckCircle, Calendar, TrendingUp, Award, ChevronDown, ChevronRight } from "lucide-react";
import { CallingPerformanceItem } from "@/lib/hooks/useCallingPerformance";

interface CallingPerformanceProps {
  data: CallingPerformanceItem[];
}

export function CallingPerformance({ data }: CallingPerformanceProps) {
  const [selectedTaskType, setSelectedTaskType] = useState<string>("all");
  const [selectedAgent, setSelectedAgent] = useState<string>("all");
  const [expandedAgents, setExpandedAgents] = useState<Set<string>>(new Set());

  // Get unique task types and agents
  const taskTypes = useMemo(() => {
    const types = new Set(data.map(item => item.task_type_code));
    return Array.from(types).sort();
  }, [data]);

  const agents = useMemo(() => {
    const agentMap = new Map<string, string>();
    data.forEach(item => {
      if (!agentMap.has(item.agent_id)) {
        agentMap.set(item.agent_id, item.agent_name);
      }
    });
    return Array.from(agentMap.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [data]);

  // Filter data based on selections
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const taskTypeMatch = selectedTaskType === "all" || item.task_type_code === selectedTaskType;
      const agentMatch = selectedAgent === "all" || item.agent_id === selectedAgent;
      return taskTypeMatch && agentMatch;
    });
  }, [data, selectedTaskType, selectedAgent]);

  // Calculate summary metrics
  const summary = useMemo(() => {
    return filteredData.reduce((acc, item) => ({
      totalAssigned: acc.totalAssigned + item.assigned_count,
      totalCalled: acc.totalCalled + item.called_count,
      totalBookings: acc.totalBookings + item.booking_count,
      totalCompleted: acc.totalCompleted + item.completed_count,
    }), {
      totalAssigned: 0,
      totalCalled: 0,
      totalBookings: 0,
      totalCompleted: 0,
    });
  }, [filteredData]);

  // Calculate conversion rates
  const callRate = summary.totalAssigned > 0
    ? ((summary.totalCalled / summary.totalAssigned) * 100).toFixed(1)
    : "0.0";

  const bookingRate = summary.totalCalled > 0
    ? ((summary.totalBookings / summary.totalCalled) * 100).toFixed(1)
    : "0.0";

  const completionRate = summary.totalAssigned > 0
    ? ((summary.totalCompleted / summary.totalAssigned) * 100).toFixed(1)
    : "0.0";

  // Group data by agent for agent performance view
  const agentPerformance = useMemo(() => {
    const agentMap = new Map<string, {
      agent_name: string;
      assigned: number;
      called: number;
      bookings: number;
      completed: number;
    }>();

    filteredData.forEach(item => {
      const existing = agentMap.get(item.agent_id) || {
        agent_name: item.agent_name,
        assigned: 0,
        called: 0,
        bookings: 0,
        completed: 0,
      };

      agentMap.set(item.agent_id, {
        agent_name: item.agent_name,
        assigned: existing.assigned + item.assigned_count,
        called: existing.called + item.called_count,
        bookings: existing.bookings + item.booking_count,
        completed: existing.completed + item.completed_count,
      });
    });

    return Array.from(agentMap.entries())
      .map(([id, stats]) => ({ id, ...stats }))
      .sort((a, b) => b.assigned - a.assigned);
  }, [filteredData]);

  const formatTaskType = (code: string) => {
    return code
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const isObstetricsTaskType = (code: string) => {
    return code.toLowerCase().includes("obstetric");
  };

  const formatBucket = (bucket: string) => {
    return bucket
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getBucketColor = (bucket: string) => {
    const colors: Record<string, string> = {
      'new': 'bg-blue-100 text-blue-700 border-blue-300',
      'booking': 'bg-green-100 text-green-700 border-green-300',
      'follow_up': 'bg-amber-100 text-amber-700 border-amber-300',
      'visited': 'bg-purple-100 text-purple-700 border-purple-300',
      'not_interested': 'bg-red-100 text-red-700 border-red-300',
      'second_opinion': 'bg-orange-100 text-orange-700 border-orange-300',
      'insurance_loan_pending': 'bg-yellow-100 text-yellow-700 border-yellow-300',
    };
    return colors[bucket] || 'bg-slate-100 text-slate-700 border-slate-300';
  };

  // Group data by agent for detailed breakdown
  const agentDetailedData = useMemo(() => {
    const agentMap = new Map<string, {
      agent_name: string;
      items: CallingPerformanceItem[];
    }>();

    filteredData.forEach(item => {
      const existing = agentMap.get(item.agent_id);
      if (existing) {
        existing.items.push(item);
      } else {
        agentMap.set(item.agent_id, {
          agent_name: item.agent_name,
          items: [item],
        });
      }
    });

    return Array.from(agentMap.entries())
      .map(([id, data]) => ({ id, ...data }))
      .sort((a, b) => a.agent_name.localeCompare(b.agent_name));
  }, [filteredData]);

  const toggleAgent = (agentId: string) => {
    const newExpanded = new Set(expandedAgents);
    if (newExpanded.has(agentId)) {
      newExpanded.delete(agentId);
    } else {
      newExpanded.add(agentId);
    }
    setExpandedAgents(newExpanded);
  };

  const [expandedObstetricsBuckets, setExpandedObstetricsBuckets] = useState<Set<string>>(new Set());

  const toggleObstetricsBucket = (agentId: string, bucket: string) => {
    const key = `${agentId}:${bucket}`;
    const next = new Set(expandedObstetricsBuckets);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setExpandedObstetricsBuckets(next);
  };

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        <Card className="p-2.5 md:p-3 gap-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] md:text-xs text-slate-600 mb-0.5">Total Assigned</p>
              <p className="text-lg md:text-2xl font-bold text-slate-900">{summary.totalAssigned}</p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-2.5 md:p-3 gap-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] md:text-xs text-slate-600 mb-0.5">Calls Made</p>
              <p className="text-lg md:text-2xl font-bold text-slate-900">{summary.totalCalled}</p>
              <p className="text-[11px] md:text-xs text-green-600 font-medium mt-0.5">
                {callRate}% call rate
              </p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Phone className="w-4 h-4 md:w-5 md:h-5 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-2.5 md:p-3 gap-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] md:text-xs text-slate-600 mb-0.5">Bookings</p>
              <p className="text-lg md:text-2xl font-bold text-slate-900">{summary.totalBookings}</p>
              <p className="text-[11px] md:text-xs text-purple-600 font-medium mt-0.5">
                {bookingRate}% conversion
              </p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 md:w-5 md:h-5 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-2.5 md:p-3 gap-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] md:text-xs text-slate-600 mb-0.5">Completed</p>
              <p className="text-lg md:text-2xl font-bold text-slate-900">{summary.totalCompleted}</p>
              <p className="text-[11px] md:text-xs text-emerald-600 font-medium mt-0.5">
                {completionRate}% completion
              </p>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 md:w-5 md:h-5 text-emerald-600" />
            </div>
          </div>
        </Card>
      </div>
    
    </div>
  );
}
