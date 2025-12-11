"use client";

import { useEffect, useState } from "react";
import { AnalyticsService } from "@/lib/services/analytics.service";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Configuration to define which columns to see for each user
// Add users and their specific tasks here to filter the view.
// If a user is not listed, all their tasks will be shown.
const USER_VISIBLE_COLUMNS: Record<string, string[]> = {
  Counsellor: ["Obstetrics", "Admissions"],
  Suparna: ["Radiology"],
  Akin: ["Admissions", "Radiology", "Follow Up", "Referral", "Lab Test"],
  Paras: ["Radiology", "Follow Up", "Referral", "Lab Test"],
  // Add if you want specific tasks
};

// Trimester options for Obstetrics
const OB_TRIMESTERS = ["T1", "T2", "T3", "Other"];

interface CallPerformanceTabProps {
  startDate: string;
  endDate: string;
}

interface TaskColumn {
  task: string;
  trimester?: string; // For Obstetrics breakdown
  label: string; // Display label
}

interface UserGroup {
  name: string;
  columns: TaskColumn[];
}

export function CallPerformanceTab({
  startDate,
  endDate,
}: CallPerformanceTabProps) {
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState<string[]>([]);
  const [userGroups, setUserGroups] = useState<UserGroup[]>([]);
  const [dataMap, setDataMap] = useState<
    Record<string, Record<string, number | string>>
  >({});

  // Filter states - initialize directly from props
  const [filterStartDate, setFilterStartDate] = useState(startDate);
  const [filterEndDate, setFilterEndDate] = useState(endDate);
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [selectedTask, setSelectedTask] = useState<string>("all");

  // Sync filter dates with props (only when props change)
  useEffect(() => {
    setFilterStartDate(startDate);
    setFilterEndDate(endDate);
  }, [startDate, endDate]);

  // Single effect for data fetching with abort controller
  useEffect(() => {
    if (!filterStartDate || !filterEndDate) return;

    let cancelled = false;
    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await AnalyticsService.getCallPerformance(
          filterStartDate,
          filterEndDate,
          controller.signal
        );
        if (!cancelled) {
          processData(result);
        }
      } catch (error) {
        if (
          !cancelled &&
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          console.error("Failed to fetch call performance", error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    // Cleanup: cancel pending request when dates change or component unmounts
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [filterStartDate, filterEndDate]);

  const processData = (
    apiData: Record<string, Record<string, number | string>>[]
  ) => {
    if (!apiData || apiData.length === 0) {
      setMetrics([]);
      setUserGroups([]);
      setDataMap({});
      return;
    }

    // 1. Extract Metrics (Rows)
    const extractedMetrics = apiData.map((item) => Object.keys(item)[0]);
    setMetrics(extractedMetrics);

    // 2. Build Data Map for easy access
    const map: Record<string, Record<string, number | string>> = {};
    apiData.forEach((item) => {
      const metricName = Object.keys(item)[0];
      map[metricName] = item[metricName];
    });
    setDataMap(map);

    // 3. Extract Columns (User_Task_Trimester) from the first metric
    const firstMetricData = Object.values(apiData[0])[0] as Record<
      string,
      number | string
    >;
    const allKeys = Object.keys(firstMetricData);

    // Filter out percentage keys and unwanted users
    const validKeys = allKeys.filter((key) => {
      const lowerKey = key.toLowerCase();
      return (
        !key.includes("_%") &&
        !lowerKey.startsWith("kshitij") &&
        !lowerKey.startsWith("kshitiz") &&
        !lowerKey.startsWith("admin") &&
        !lowerKey.startsWith("first")
      );
    });

    // Parse keys: "User_Task_Trimester" format
    // Example: "Counsellor_Obstetrics_T1", "Suparna_Radiology_Count"
    const groups: Record<string, TaskColumn[]> = {};

    validKeys.forEach((key) => {
      const parts = key.split("_");
      if (parts.length < 3) return;

      const user = parts[0];
      const task = parts[1];
      const trimester = parts.slice(2).join("_"); // "T1", "Count", etc.

      if (!groups[user]) {
        groups[user] = [];
      }

      // Check if this column already exists
      const exists = groups[user].some(
        (col) => col.task === task && col.trimester === trimester
      );

      if (!exists) {
        let label = trimester;
        if (task === "Obstetrics" && OB_TRIMESTERS.includes(trimester)) {
          label = trimester; // T1, T2, T3, Other
        } else if (trimester === "Count") {
          label = task; // Just show task name
        }

        groups[user].push({
          task,
          trimester,
          label,
        });
      }
    });

    // Convert to array and apply user config filter
    const sortedGroups: UserGroup[] = Object.keys(groups)
      .sort()
      .map((user) => {
        let columns = groups[user];

        // Apply configuration filter
        if (USER_VISIBLE_COLUMNS[user]) {
          columns = columns.filter((col) =>
            USER_VISIBLE_COLUMNS[user].includes(col.task)
          );
        }

        return {
          name: user,
          columns,
        };
      })
      .filter((group) => group.columns.length > 0);

    setUserGroups(sortedGroups);
  };

  const getRowColor = (metric: string) => {
    const m = metric.toLowerCase();
    if (m.includes("completed"))
      return "bg-green-100 hover:bg-green-200 font-bold";
    if (m.includes("booking")) return "bg-blue-100 hover:bg-blue-200";
    if (m === "pending tasks")
      return "bg-yellow-100 hover:bg-yellow-200 font-bold";
    if (m === "total") return "bg-orange-100 hover:bg-orange-200 font-bold";
    if (m === "patients outreached") return "font-bold";
    return "";
  };

  // Get all unique users and tasks for filter dropdowns
  const allUsers = userGroups.map((g) => g.name);
  const allTasks = Array.from(
    new Set(userGroups.flatMap((g) => g.columns.map((c) => c.task)))
  );

  // Apply filters
  const filteredUserGroups = userGroups
    .filter((group) => selectedUser === "all" || group.name === selectedUser)
    .map((group) => {
      let columns = group.columns;

      // Apply UI task filter
      if (selectedTask !== "all") {
        columns = columns.filter((col) => col.task === selectedTask);
      }

      return {
        ...group,
        columns,
      };
    })
    .filter((group) => group.columns.length > 0);

  if (loading && metrics.length === 0) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  if (metrics.length === 0) {
    return null;
  }

  return (
    <div>
      {/* Call Performance Report Card */}
      <Card className="overflow-hidden border-none shadow-md">
        <div className="flex justify-center pt-0.5 ">
          <div
            style={{ backgroundColor: "#103a6d" }}
            className="w-fit md:w-1/3 py-0.5 px-2 text-center rounded-b-md"
          >
            <h2 className="text-sm font-bold text-white whitespace-nowrap">
              Call Performance Report
            </h2>
          </div>
        </div>

        {/* Filters Section */}
        <div className="px-2 py-1 bg-slate-50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
            {/* Start Date Filter */}
            <div className="space-y-0.5">
              <Label htmlFor="start-date" className="text-xs font-medium">
                Start Date
              </Label>
              <Input
                id="start-date"
                type="date"
                value={filterStartDate}
                onChange={(e) => setFilterStartDate(e.target.value)}
                className="w-full h-7 text-xs"
              />
            </div>

            {/* End Date Filter */}
            <div className="space-y-0.5">
              <Label htmlFor="end-date" className="text-xs font-medium">
                End Date
              </Label>
              <Input
                id="end-date"
                type="date"
                value={filterEndDate}
                onChange={(e) => setFilterEndDate(e.target.value)}
                className="w-full h-7 text-xs"
              />
            </div>

            {/* User Filter */}
            <div className="space-y-0.5">
              <Label htmlFor="user-filter" className="text-xs font-medium">
                User
              </Label>
              <Select value={selectedUser} onValueChange={setSelectedUser}>
                <SelectTrigger id="user-filter" className="w-full h-7 text-xs">
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  {allUsers.map((user) => (
                    <SelectItem key={user} value={user}>
                      {user}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Task Type Filter */}
            <div className="space-y-0.5">
              <Label htmlFor="task-filter" className="text-xs font-medium">
                Task Type
              </Label>
              <Select value={selectedTask} onValueChange={setSelectedTask}>
                <SelectTrigger id="task-filter" className="w-full h-7 text-xs">
                  <SelectValue placeholder="Select task" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks</SelectItem>
                  {allTasks.map((task) => (
                    <SelectItem key={task} value={task}>
                      {task}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table className="border-collapse border-2 border-slate-300 text-m">
              <TableHeader>
                {/* First Header Row: Users */}
                <TableRow className="bg-slate-100 hover:bg-slate-100">
                  <TableHead className="border border-slate-200 border-r-2 border-r-slate-300 border-l-2 border-l-slate-300 text-center font-bold text-slate-900 w-[140px] py-1.5 text-xs">
                    Users
                  </TableHead>
                  {filteredUserGroups.map((group) => (
                    <TableHead
                      key={group.name}
                      colSpan={group.columns.length}
                      className="border border-slate-200 border-r-2 border-r-slate-200 text-center font-bold text-slate-800 py-1.5 text-xs"
                    >
                      {group.name}
                    </TableHead>
                  ))}
                </TableRow>
                {/* Second Header Row: Task Types */}
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="border border-slate-200 border-r-2 border-r-slate-300 border-l-2 border-l-slate-300 font-bold text-slate-900 py-1 text-xs">
                    Actionables
                  </TableHead>
                  {filteredUserGroups.map((group) => {
                    // Group columns by task for proper header display
                    const taskGroups = group.columns.reduce((acc, col) => {
                      if (!acc[col.task]) acc[col.task] = [];
                      acc[col.task].push(col);
                      return acc;
                    }, {} as Record<string, TaskColumn[]>);

                    const taskEntries = Object.entries(taskGroups);

                    return taskEntries.map(([task, cols], index) => {
                      // Check if we should merge cells vertically (when task name equals label and it's a single column)
                      const shouldMerge =
                        cols.length === 1 && cols[0].label === task;

                      return (
                        <TableHead
                          key={`${group.name}-${task}`}
                          colSpan={cols.length}
                          rowSpan={shouldMerge ? 2 : 1}
                          className={`border border-slate-200 ${
                            shouldMerge ? "border-b-2 border-b-slate-300" : ""
                          } text-center font-bold text-slate-800 align-middle py-1 text-xs ${
                            index === taskEntries.length - 1
                              ? "border-r-2 border-r-slate-200"
                              : ""
                          }`}
                        >
                          {task}
                        </TableHead>
                      );
                    });
                  })}
                </TableRow>
                {/* Third Header Row: Trimesters (for Obstetrics) */}
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="border border-slate-200 border-b-2 border-b-slate-300 border-r-2 border-r-slate-300 border-l-2 border-l-slate-300 font-bold text-slate-900 py-1 text-xs">
                    Metrics
                  </TableHead>
                  {filteredUserGroups.map((group) =>
                    group.columns.map((col, index) => {
                      // Skip rendering if this cell was merged in the row above
                      if (col.label === col.task) {
                        // Double check if it was a single column group to be safe, though label===task usually implies it
                        const colsForTask = group.columns.filter(
                          (c) => c.task === col.task
                        );
                        if (colsForTask.length === 1) {
                          return null;
                        }
                      }

                      return (
                        <TableHead
                          key={`${group.name}-${col.task}-${col.trimester}`}
                          className={`border border-slate-200 border-b-2 border-b-slate-300 text-center font-bold text-slate-900 min-w-[60px] py-1 text-xs ${
                            index === group.columns.length - 1
                              ? "border-r-2 border-r-slate-200"
                              : ""
                          }`}
                        >
                          {col.label}
                        </TableHead>
                      );
                    })
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.map((metric) => (
                  <TableRow
                    key={metric}
                    className={`${getRowColor(metric)} transition-colors`}
                  >
                    <TableCell className="border border-slate-200 border-r-2 border-r-slate-300 border-l-2 border-l-slate-300 font-medium text-slate-900 py-1.5 text-xs">
                      {metric === "Total"
                        ? "Total (Pending + Patients Outreached)"
                        : metric}
                    </TableCell>
                    {filteredUserGroups.map((group) =>
                      group.columns.map((col, index) => {
                        const key = `${group.name}_${col.task}_${col.trimester}`;
                        const value = dataMap[metric]?.[key] ?? 0;

                        return (
                          <TableCell
                            key={`${metric}-${key}`}
                            className={`border border-slate-200 text-center text-slate-700 py-1.5 text-sm ${
                              index === group.columns.length - 1
                                ? "border-r-2 border-r-slate-200"
                                : ""
                            }`}
                          >
                            {value}
                          </TableCell>
                        );
                      })
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
