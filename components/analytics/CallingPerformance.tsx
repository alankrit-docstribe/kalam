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

      {/* Agent Performance Table */}
      <Card className="p-3 md:p-4 gap-3">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2 md:mb-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm md:text-base font-semibold text-slate-900">Agent Performance</h2>
          </div>

          {/* Compact Filters */}
          <div className="flex items-center gap-2 text-xs">
            <select
              value={selectedTaskType}
              onChange={(e) => setSelectedTaskType(e.target.value)}
              className="px-2 py-1.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Task Types</option>
              {taskTypes.map(type => (
                <option key={type} value={type}>
                  {formatTaskType(type)}
                </option>
              ))}
            </select>

            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="px-2 py-1.5 border border-slate-300 rounded-md focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Agents</option>
              {agents.map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 md:mx-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Agent</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Assigned</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Called</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Call Rate</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Bookings</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Conversion</th>
                <th className="text-right py-1.5 px-2 md:px-3 text-[11px] md:text-xs font-semibold text-slate-700">Completed</th>
              </tr>
            </thead>
            <tbody>
              {agentPerformance.map((agent, index) => {
                const agentCallRate = agent.assigned > 0
                  ? ((agent.called / agent.assigned) * 100).toFixed(1)
                  : "0.0";
                const agentConversion = agent.called > 0
                  ? ((agent.bookings / agent.called) * 100).toFixed(1)
                  : "0.0";

                return (
                  <tr key={agent.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-1.5 px-2 md:px-3">
                      <span className="text-xs md:text-sm text-slate-900">{agent.agent_name}</span>
                    </td>
                    <td className="py-1.5 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{agent.assigned}</td>
                    <td className="py-1.5 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{agent.called}</td>
                    <td className="py-1.5 px-2 md:px-3 text-right">
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-[11px] md:text-xs">
                        {agentCallRate}%
                      </Badge>
                    </td>
                    <td className="py-1.5 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{agent.bookings}</td>
                    <td className="py-1.5 px-2 md:px-3 text-right">
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300 text-[11px] md:text-xs">
                        {agentConversion}%
                      </Badge>
                    </td>
                    <td className="py-1.5 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{agent.completed}</td>
                  </tr>
                );
              })}
            </tbody>
            {agentPerformance.length > 0 && (
              <tfoot>
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
                  <td className="py-2 px-2 md:px-3">
                    <span className="text-xs md:text-sm text-slate-900">Total</span>
                  </td>
                  <td className="py-2 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{summary.totalAssigned}</td>
                  <td className="py-2 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{summary.totalCalled}</td>
                  <td className="py-2 px-2 md:px-3 text-right">
                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-400 text-[11px] md:text-xs font-semibold">
                      {callRate}%
                    </Badge>
                  </td>
                  <td className="py-2 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{summary.totalBookings}</td>
                  <td className="py-2 px-2 md:px-3 text-right">
                    <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-400 text-[11px] md:text-xs font-semibold">
                      {bookingRate}%
                    </Badge>
                  </td>
                  <td className="py-2 px-2 md:px-3 text-right text-xs md:text-sm text-slate-900">{summary.totalCompleted}</td>
                </tr>
              </tfoot>
            )}
          </table>

          {agentPerformance.length === 0 && (
            <div className="text-center py-6 text-sm text-slate-500">
              No performance data available for the selected filters
            </div>
          )}
        </div>
      </Card>

      {/* Detailed Breakdown by Agent */}
      <Card className="p-3 md:p-4 gap-3">
        <div className="flex items-center gap-2 mb-2 md:mb-3">
          <TrendingUp className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm md:text-base font-semibold text-slate-900">Detailed Performance by Agent</h2>
        </div>

        <div className="space-y-1.5 md:space-y-2">
          {agentDetailedData.map((agent) => {
            const isExpanded = expandedAgents.has(agent.id);
            const agentTotals = agent.items.reduce((acc, item) => ({
              assigned: acc.assigned + item.assigned_count,
              called: acc.called + item.called_count,
              bookings: acc.bookings + item.booking_count,
              completed: acc.completed + item.completed_count,
            }), { assigned: 0, called: 0, bookings: 0, completed: 0 });

            const obstetricsItems = agent.items.filter(item => isObstetricsTaskType(item.task_type_code));
            const otherItems = agent.items.filter(item => !isObstetricsTaskType(item.task_type_code));

            // Group obstetrics items by bucket and aggregate metrics + call-derived insights
            const obstetricsByBucket = new Map<string, {
              bucket: string;
              assigned: number;
              called: number;
              bookings: number;
              completed: number;
              journeyMap: Record<string, number>;
              packageMap: Record<string, number>;
            }>();

            obstetricsItems.forEach(item => {
              const key = item.bucket;
              let bucketData = obstetricsByBucket.get(key);
              if (!bucketData) {
                bucketData = {
                  bucket: key,
                  assigned: 0,
                  called: 0,
                  bookings: 0,
                  completed: 0,
                  journeyMap: {},
                  packageMap: {},
                };
                obstetricsByBucket.set(key, bucketData);
              }

              bucketData.assigned += item.assigned_count;
              bucketData.called += item.called_count;
              bucketData.bookings += item.booking_count;
              bucketData.completed += item.completed_count;

              const summary = item.call_derived_summary;
              if (!summary) return;

              if (summary.journey_stage) {
                Object.entries(summary.journey_stage).forEach(([stage, count]) => {
                  const k = stage.toString().toLowerCase();
                  if (k === "none" || k === "unknown") return;
                  bucketData!.journeyMap[stage] = (bucketData!.journeyMap[stage] || 0) + count;
                });
              }

              if (summary.package_interest) {
                Object.entries(summary.package_interest).forEach(([pkg, count]) => {
                  const k = pkg.toString().toLowerCase();
                  if (k === "none" || k === "unknown") return;
                  bucketData!.packageMap[pkg] = (bucketData!.packageMap[pkg] || 0) + count;
                });
              }
            });

            const obstetricsBuckets = Array.from(obstetricsByBucket.values());

            return (
              <div key={agent.id} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                {/* Agent Header - Clickable */}
                <button
                  onClick={() => toggleAgent(agent.id)}
                  className="w-full px-3 py-2 bg-gradient-to-r from-slate-50 to-slate-100/50 hover:from-slate-100 hover:to-slate-100 transition-all flex items-center justify-between border-b border-slate-200"
                >
                  <div className="flex items-center gap-2 w-full md:w-auto">
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 md:h-4 md:w-4 text-blue-600 flex-shrink-0" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 md:h-4 md:w-4 text-slate-600 flex-shrink-0" />
                    )}
                    <span className="text-xs md:text-sm font-semibold text-slate-900">{agent.agent_name}</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] md:text-xs">
                      {agent.items.length} {agent.items.length === 1 ? 'task' : 'tasks'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] md:text-xs">
                    <div className="flex flex-col items-center px-1.5 md:px-2">
                      <span className="text-slate-500 text-[10px] uppercase tracking-wide">Assigned</span>
                      <span className="font-bold text-xs md:text-sm text-slate-900">{agentTotals.assigned}</span>
                    </div>
                    <div className="h-8 w-px bg-slate-300"></div>
                    <div className="flex flex-col items-center px-1.5 md:px-2">
                      <span className="text-slate-500 text-[10px] uppercase tracking-wide">Called</span>
                      <span className="font-bold text-xs md:text-sm text-green-600">{agentTotals.called}</span>
                    </div>
                    <div className="h-8 w-px bg-slate-300"></div>
                    <div className="flex flex-col items-center px-1.5 md:px-2">
                      <span className="text-slate-500 text-[10px] uppercase tracking-wide">Bookings</span>
                      <span className="font-bold text-xs md:text-sm text-purple-600">{agentTotals.bookings}</span>
                    </div>
                    <div className="h-8 w-px bg-slate-300"></div>
                    <div className="flex flex-col items-center px-1.5 md:px-2">
                      <span className="text-slate-500 text-[10px] uppercase tracking-wide">Completed</span>
                      <span className="font-bold text-xs md:text-sm text-emerald-600">{agentTotals.completed}</span>
                    </div>
                  </div>
                </button>

                {/* Expanded Content - Agent's Tasks */}
                {isExpanded && (
                  <div className="bg-white p-2.5 md:p-3">
                    <div className="space-y-1 md:space-y-1.5">
                      {/* Obstetrics grouped view */}
                      {obstetricsBuckets.length > 0 && (
                        <div className="bg-slate-50 rounded-lg border border-slate-200">
                          <div className="p-2.5 md:p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs md:text-sm font-medium text-slate-900">
                                  Obstetrics tasks
                                </span>
                                <Badge
                                  variant="outline"
                                  className="bg-pink-50 text-pink-700 border-pink-300 text-[11px] md:text-xs"
                                >
                                  {obstetricsItems.length} statuses
                                </Badge>
                              </div>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-[11px] md:text-xs">
                                <thead>
                                  <tr className="border-b border-slate-200">
                                    <th className="py-1.5 px-2 text-left font-semibold text-slate-700">Bucket</th>
                                    <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Assigned</th>
                                    <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Called</th>
                                    <th className="py-1.5 px-2 text-right font-semibold text-slate-700">Bookings</th>
                                    <th className="py-1.5 pl-2 text-right font-semibold text-slate-700">Completed</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {obstetricsBuckets.map(bucket => {
                                    const key = `${agent.id}:${bucket.bucket}`;
                                    const isBucketExpanded = expandedObstetricsBuckets.has(key);
                                    const journeyEntries = Object.entries(bucket.journeyMap);

                                    return (
                                      <React.Fragment key={bucket.bucket}>
                                        <tr
                                          className="border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-100/60"
                                          onClick={() => toggleObstetricsBucket(agent.id, bucket.bucket)}
                                        >
                                          <td className="py-1.5 px-2 align-middle">
                                            <div className="flex items-center gap-1.5">
                                              {isBucketExpanded ? (
                                                <ChevronDown className="h-3 w-3 text-slate-500" />
                                              ) : (
                                                <ChevronRight className="h-3 w-3 text-slate-500" />
                                              )}
                                              <Badge
                                                variant="outline"
                                                className={`${getBucketColor(bucket.bucket)} text-[10px] px-1 py-0`}
                                              >
                                                {formatBucket(bucket.bucket)}
                                              </Badge>
                                            </div>
                                          </td>
                                          <td className="py-1.5 px-2 text-right align-middle text-slate-900">
                                            {bucket.assigned}
                                          </td>
                                          <td className="py-1.5 px-2 text-right align-middle text-green-700">
                                            {bucket.called}
                                          </td>
                                          <td className="py-1.5 px-2 text-right align-middle text-purple-700">
                                            {bucket.bookings}
                                          </td>
                                          <td className="py-1.5 pl-2 text-right align-middle text-emerald-700">
                                            {bucket.completed}
                                          </td>
                                        </tr>
                                        {isBucketExpanded && journeyEntries.length > 0 && (
                                          <tr>
                                            <td colSpan={5} className="pt-1.5 pb-2">
                                              <div className="border-t border-slate-200 pt-2">
                                                <div className="text-[11px] md:text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                                                  <TrendingUp className="w-3 h-3" />
                                                  Call Insights ({formatBucket(bucket.bucket)})
                                                </div>
                                                <div className="text-[10px] text-slate-500 mb-1">
                                                  Journey stages
                                                </div>
                                                <div className="flex flex-wrap gap-1.5">
                                                  {journeyEntries.map(([stage, count], idx) => (
                                                    <div
                                                      key={idx}
                                                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5"
                                                    >
                                                      <span className="text-[10px] md:text-[11px] text-slate-700">
                                                        {formatBucket(stage)}
                                                      </span>
                                                      <span className="text-[10px] md:text-[11px] font-semibold text-blue-600">
                                                        {count as number}
                                                      </span>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            </td>
                                          </tr>
                                        )}
                                      </React.Fragment>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Non-obstetrics tasks as individual cards */}
                      {otherItems.map((item, index) => {
                        const journeyEntries = item.call_derived_summary?.journey_stage
                          ? Object.entries(item.call_derived_summary.journey_stage).filter(([key]) => {
                              const k = key.toString().toLowerCase();
                              return k !== "none" && k !== "unknown";
                            })
                          : [];
                        const hasCallDerived = journeyEntries.length > 0;

                        return (
                          <div key={index} className="bg-slate-50 rounded-lg border border-slate-200">
                            <div className="p-2.5 md:p-3 hover:border-blue-300 hover:bg-blue-50/30 transition-all">
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 flex-1">
                                  <div className="flex flex-col gap-1">
                                    <span className="text-xs md:text-sm font-medium text-slate-900">{formatTaskType(item.task_type_code)}</span>
                                    <Badge variant="outline" className={`${getBucketColor(item.bucket)} text-[11px] md:text-xs w-fit`}>
                                      {formatBucket(item.bucket)}
                                    </Badge>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 md:flex md:items-center gap-2 md:gap-4 text-[11px] md:text-xs">
                                  <div className="text-center">
                                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">Assigned</div>
                                    <div className="text-xs md:text-sm font-semibold text-slate-900">{item.assigned_count}</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">Called</div>
                                    <div className="text-xs md:text-sm font-semibold text-green-600">{item.called_count}</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">Bookings</div>
                                    <div className="text-xs md:text-sm font-semibold text-purple-600">{item.booking_count}</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="text-[10px] text-slate-500 uppercase tracking-wide">Completed</div>
                                    <div className="text-xs md:text-sm font-semibold text-emerald-600">{item.completed_count}</div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Call Derived Summary */}
                            {hasCallDerived && (
                              <div className="px-2.5 md:px-3 pb-2.5 md:pb-3 pt-2 border-t border-slate-200 bg-gradient-to-b from-white to-slate-50">
                                <div className="text-[11px] md:text-xs font-semibold text-slate-700 mb-1.5 md:mb-2 flex items-center gap-1">
                                  <TrendingUp className="w-3 h-3" />
                                  Call Insights
                                </div>
                                <div className="text-[10px] text-slate-500 mb-1">
                                  Journey stages
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {journeyEntries.map(([stage, count], idx) => (
                                    <div
                                      key={idx}
                                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5"
                                    >
                                      <span className="text-[10px] md:text-[11px] text-slate-700">
                                        {formatBucket(stage)}
                                      </span>
                                      <span className="text-[10px] md:text-[11px] font-semibold text-blue-600">
                                        {count as number}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {agentDetailedData.length === 0 && (
            <div className="text-center py-6 text-sm text-slate-500">
              No data available for the selected filters
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
