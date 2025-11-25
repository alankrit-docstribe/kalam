"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Settings2,
  Download,
  Filter,
  GripVertical,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  MultiSelect,
  type MultiSelectOption,
} from "@/components/ui/multi-select";
import { Input } from "@/components/ui/input";
import SegmentedControl from "./segmented-control";
import { useRouter } from "next/navigation";
import { useAvailableWorkflows } from "@/lib/hooks/use-available-workflows";

export type TaskData = {
  id: string;
  riskLevel: "High Risk" | "Rising Risk" | "Medium Risk" | "Low Risk";
  status: "Not Worked" | "Worked" | "Completed";
  agentWorkedStatus?: string;
  taskCount: number;
  name: string;
  age: number;
  gender: "Male" | "Female";
  patientId: string;
  phone?: string;
  clientUhid?: string;
  specialty: string;
  diseaseCohort: string;
  patientTrajectory: string;
  patientTimeline: string;
  doctor: string;
  lastVisit: string;
  createdAt?: string;
  is_verified?: boolean;
};

type SortDirection = "asc" | "desc" | null;
type Density = "compact" | "comfortable" | "spacious";

type ColumnDef = {
  id: string;
  label: string;
  width: number;
  visible: boolean;
  sortable: boolean;
  filterable?: boolean;
};

const JUST_CREATED_WINDOW_MINUTES = 300;

const isJustCreated = (createdAt?: string) => {
  if (!createdAt) return false;
  const createdDate = new Date(createdAt);
  if (Number.isNaN(createdDate.getTime())) return false;

  // Convert UTC to IST (UTC + 5:30)
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const createdTimeIST = createdDate.getTime() + istOffset;
  const currentTimeIST = Date.now() + istOffset;

  const diffInMinutes = Math.abs(currentTimeIST - createdTimeIST) / (1000 * 60);
  return diffInMinutes <= JUST_CREATED_WINDOW_MINUTES;
};

const toTitleCase = (str: string) => {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const DEFAULT_COLUMNS: ColumnDef[] = [
  {
    id: "name",
    label: "Patient Name",
    width: 200,
    visible: true,
    sortable: true,
    filterable: true,
  },
  // { id: "patientId", label: "ID", width: 100, visible: true, sortable: true, filterable: true },
  {
    id: "clientUhid",
    label: "ID",
    width: 130,
    visible: true,
    sortable: true,
    filterable: true,
  },
  {
    id: "phone",
    label: "Phone",
    width: 130,
    visible: true,
    sortable: false,
    filterable: true,
  },
  { id: "age", label: "Age/Gender", width: 110, visible: true, sortable: true },
  {
    id: "status",
    label: "Worked/Not Worked",
    width: 140,
    visible: true,
    sortable: true,
    filterable: true,
  },
  {
    id: "agentWorkedStatus",
    label: "Status",
    width: 110,
    visible: true,
    sortable: true,
    filterable: true,
  },
  {
    id: "verified",
    label: "Verified",
    width: 100,
    visible: true,
    sortable: true,
  },
  {
    id: "doctorInfo",
    label: "Doctor Info",
    width: 240,
    visible: true,
    sortable: true,
    filterable: true,
  },
  {
    id: "diseaseCohort",
    label: "Disease Cohort",
    width: 160,
    visible: false,
    sortable: true,
    filterable: true,
  },
  {
    id: "patientTrajectory",
    label: "Trajectory",
    width: 120,
    visible: false,
    sortable: true,
    filterable: true,
  },
  {
    id: "patientTimeline",
    label: "Timeline",
    width: 120,
    visible: false,
    sortable: true,
    filterable: true,
  },
];

interface AdvancedTaskTableProps {
  tasks: TaskData[];
  // Optional top-level context tabs to mirror the desktop header, shown next to the search
  departmentType?: string; // Now supports "opd" | "ipd" | "cancer" dynamically
  onDepartmentTypeChange?: (v: string) => void;
  viewTab?: "patient" | "task";
  onViewTabChange?: (v: "patient" | "task") => void;
  // Optional secondary row that appears directly below the toolbar (used for chips tabs)
  secondaryRow?: React.ReactNode;
  // Backend search props
  searchQuery?: string;
  onSearchQueryChange?: (v: string) => void;
  // Current bucket/status for conditional column display
  activeStatusTab?: string;
  // All buckets for the current workflow to match bucket codes
  workflowBuckets?: Array<{ id: string; bucket_code?: string; name?: string }>;
}

export default function AdvancedTaskTable({
  tasks,
  departmentType,
  onDepartmentTypeChange,
  viewTab,
  onViewTabChange,
  secondaryRow,
  searchQuery = "",
  onSearchQueryChange,
  activeStatusTab,
  workflowBuckets,
}: AdvancedTaskTableProps) {
  const router = useRouter();
  const availableWorkflows = useAvailableWorkflows();

  // Dynamically adjust columns based on activeStatusTab
  const adjustedColumns = React.useMemo(() => {
    // Find the matching bucket
    const currentBucket = workflowBuckets?.find(
      (b) =>
        b.id === activeStatusTab ||
        b.bucket_code === activeStatusTab ||
        b.name === activeStatusTab
    );

    // Check if this is the "new" bucket by checking bucket_code or name
    const isNewBucket =
      currentBucket?.bucket_code?.toUpperCase() === "NEW" ||
      currentBucket?.name?.toUpperCase() === "NEW" ||
      activeStatusTab?.toUpperCase() === "NEW";

    // Check if this is "todays" or "pending" bucket
    const bucketCodeUpper =
      currentBucket?.bucket_code?.toUpperCase() ||
      activeStatusTab?.toUpperCase() ||
      "";
    const isTodaysOrPending =
      bucketCodeUpper === "TODAYS" || bucketCodeUpper === "PENDING";

    return DEFAULT_COLUMNS.map((col) => {
      // Only show verified column when activeStatusTab is "new"
      if (col.id === "verified") {
        return { ...col, visible: isNewBucket };
      }
      // Only show agentWorkedStatus column in "todays" or "pending" buckets
      if (col.id === "agentWorkedStatus") {
        return { ...col, visible: isTodaysOrPending };
      }
      return col;
    });
  }, [activeStatusTab, workflowBuckets]);

  const [columns, setColumns] = React.useState<ColumnDef[]>(adjustedColumns);
  const [sortColumn, setSortColumn] = React.useState<string | null>(null);
  const [sortDirection, setSortDirection] = React.useState<SortDirection>(null);
  const [density] = React.useState<Density>("comfortable");

  // Update columns when activeStatusTab changes
  React.useEffect(() => {
    setColumns(adjustedColumns);
  }, [adjustedColumns]);
  // Column resizing state
  const [resizing, setResizing] = React.useState<{
    id: string;
    startX: number;
    startWidth: number;
  } | null>(null);

  // Filters
  // const [riskFilters, setRiskFilters] = React.useState<string[]>([])
  // const [statusFilters, setStatusFilters] = React.useState<string[]>([])
  // const [specialtyFilters, setSpecialtyFilters] = React.useState<string[]>([])
  // const [doctorFilters, setDoctorFilters] = React.useState<string[]>([])

  // Navigation handler
  const handlePatientClick = (patientId: string) => {
    router.push(`/patient/${patientId}`);
  };

  // Get unique values for filters
  // const uniqueRisks: MultiSelectOption[] = Array.from(new Set(tasks.map(t => t.riskLevel))).map(r => ({
  //   label: r,
  //   value: r,
  // }))

  // const uniqueStatuses: MultiSelectOption[] = Array.from(new Set(tasks.map(t => t.status))).map(s => ({
  //   label: s,
  //   value: s,
  // }))

  // const uniqueSpecialties: MultiSelectOption[] = Array.from(new Set(tasks.map(t => t.specialty))).map(s => ({
  //   label: s,
  //   value: s,
  // }))

  // const uniqueDoctors: MultiSelectOption[] = Array.from(new Set(tasks.map(t => t.doctor))).map(d => ({
  //   label: d,
  //   value: d,
  // }))

  // Filtering logic (search is now handled by parent via backend API)
  // const filteredTasks = React.useMemo(() => {
  //   return tasks.filter(task => {
  //     // Multi-select filters only (search is handled by parent component)
  //     if (riskFilters.length > 0 && !riskFilters.includes(task.riskLevel)) return false
  //     if (statusFilters.length > 0 && !statusFilters.includes(task.status)) return false
  //     if (specialtyFilters.length > 0 && !specialtyFilters.includes(task.specialty)) return false
  //     if (doctorFilters.length > 0 && !doctorFilters.includes(task.doctor)) return false

  //     return true
  //   })
  // }, [tasks, riskFilters, statusFilters, specialtyFilters, doctorFilters])
  const filteredTasks = tasks;

  // Sorting logic
  const sortedTasks = React.useMemo(() => {
    if (!sortColumn || !sortDirection) return filteredTasks;

    return [...filteredTasks].sort((a, b) => {
      // Handle special case for doctorInfo column (sort by doctor name)
      if (sortColumn === "doctorInfo") {
        const aValue = a.doctor;
        const bValue = b.doctor;
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      const aValue = a[sortColumn as keyof TaskData];
      const bValue = b[sortColumn as keyof TaskData];

      if (aValue === undefined || bValue === undefined) return 0;

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortDirection === "asc"
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });
  }, [filteredTasks, sortColumn, sortDirection]);

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else if (sortDirection === "desc") {
        setSortDirection(null);
        setSortColumn(null);
      }
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  const toggleColumn = (columnId: string) => {
    setColumns((cols) =>
      cols.map((col) =>
        col.id === columnId ? { ...col, visible: !col.visible } : col
      )
    );
  };

  // Column resize handlers
  const MIN_COL_WIDTH = 80;
  const onResizeStart = (
    e: React.MouseEvent,
    id: string,
    startWidth: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setResizing({ id, startX: e.clientX, startWidth });
  };

  React.useEffect(() => {
    if (!resizing) return;
    const onMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - resizing.startX;
      const newWidth = Math.max(MIN_COL_WIDTH, resizing.startWidth + delta);
      setColumns((cols) =>
        cols.map((c) => (c.id === resizing.id ? { ...c, width: newWidth } : c))
      );
    };
    const onMouseUp = () => setResizing(null);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [resizing]);

  const exportToCSV = () => {
    const visibleColumns = columns.filter((col) => col.visible);
    const headers = visibleColumns.map((col) => col.label).join(",");
    const rows = sortedTasks.map((task) =>
      visibleColumns
        .map((col) => {
          const value = task[col.id as keyof TaskData];
          return typeof value === "string" ? `"${value}"` : value;
        })
        .join(",")
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tasks-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const resetFilters = () => {
    // setRiskFilters([])
    // setStatusFilters([])
    // setSpecialtyFilters([])
    // setDoctorFilters([])
    onSearchQueryChange?.("");
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case "High Risk":
        return "bg-red-100 text-red-700 border-red-300";
      case "Rising Risk":
        return "bg-orange-100 text-orange-700 border-orange-300";
      case "Medium Risk":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "Low Risk":
        return "bg-green-100 text-green-700 border-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Not Worked":
        return "bg-red-100 text-red-700";
      case "Worked":
        return "bg-green-100 text-green-700";
      case "Completed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-green-600 text-gray-700";
    }
  };

  const densityMap = {
    compact: { padding: "px-2 py-1", text: "text-xs" },
    comfortable: { padding: "px-3 py-2.5", text: "text-sm" },
    spacious: { padding: "px-4 py-4", text: "text-sm" },
  };

  const visibleColumns = columns.filter((col) => col.visible);
  // const hasActiveFilters = riskFilters.length > 0 || statusFilters.length > 0 ||
  //   specialtyFilters.length > 0 || doctorFilters.length > 0
  const hasActiveFilters = false;

  return (
    <div className="flex flex-col gap-4 ml-8">
      {/* Toolbar - Single Line */}
      <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg border border-border flex-wrap">
        {/* Context tabs: Dynamic workflows and Patient/Task (now placed before search) */}
        {typeof departmentType !== "undefined" &&
          typeof viewTab !== "undefined" && (
            <div className="flex items-center gap-2 shrink-0">
              <SegmentedControl
                items={availableWorkflows.map((w) => ({
                  label: w.label,
                  value: w.code.toLowerCase(),
                }))}
                defaultValue={departmentType}
                onChange={(v) => onDepartmentTypeChange?.(v)}
                size="xs"
              />
              {departmentType === "opd" && (
                <SegmentedControl
                  items={[
                    {
                      label: "Patient",
                      value: "patient",
                      icon: (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="w-4 h-4"
                        >
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      ),
                    },
                    {
                      label: "Task",
                      value: "task",
                      icon: (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="w-4 h-4"
                        >
                          <path d="M9 11l3 3L22 4" />
                          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1-2-2h11" />
                        </svg>
                      ),
                    },
                  ]}
                  defaultValue={viewTab}
                  onChange={(v) => onViewTabChange?.(v as "patient" | "task")}
                  size="xs"
                />
              )}
            </div>
          )}

        {/* Search (moved after tabs) - Powered by backend API */}
        <div className="flex-1 min-w-[200px] max-w-[300px]">
          <Input
            placeholder="Search patients by name, phone, or UHID..."
            value={searchQuery}
            onChange={(e) => onSearchQueryChange?.(e.target.value)}
            className="h-9"
          />
        </div>

        {/* Filters */}
        {/* <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter className="h-3.5 w-3.5" />
        </div>

        <MultiSelect
          options={uniqueRisks}
          selected={riskFilters}
          onChange={setRiskFilters}
          placeholder="Risk"
          className="w-[140px]"
        />

        <MultiSelect
          options={uniqueStatuses}
          selected={statusFilters}
          onChange={setStatusFilters}
          placeholder="Status"
          className="w-[140px]"
        />

        <MultiSelect
          options={uniqueSpecialties}
          selected={specialtyFilters}
          onChange={setSpecialtyFilters}
          placeholder="Specialty"
          className="w-[140px]"
        />

        <MultiSelect
          options={uniqueDoctors}
          selected={doctorFilters}
          onChange={setDoctorFilters}
          placeholder="Doctor"
          className="w-[140px]"
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs h-9 px-2">
            Clear
          </Button>
        )} */}

        {/* Divider */}
        {/* <div className="h-6 w-px bg-border mx-1" /> */}

        {/* Stats */}
        {/* <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            <strong className="text-foreground">{sortedTasks.length}</strong>/{tasks.length}
          </span>
        </div> */}

        {/* Actions removed: Export and Columns buttons */}
      </div>

      {secondaryRow && <div className="-mt-2">{secondaryRow}</div>}

      {/* Table */}
      <div className="w-full overflow-auto border border-border rounded-lg bg-background shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b border-border sticky top-0 z-10">
            <tr>
              {visibleColumns.map((column) => (
                <th
                  key={column.id}
                  style={{ width: column.width, minWidth: column.width }}
                  className={cn(
                    "relative group px-3 py-3 text-left font-semibold text-xs tracking-wider border-r border-border last:border-r-0",
                    column.sortable &&
                      "cursor-pointer hover:bg-muted/80 select-none"
                  )}
                  onClick={() => column.sortable && handleSort(column.id)}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.label}</span>
                    {column.sortable && (
                      <span className="ml-auto">
                        {sortColumn === column.id ? (
                          sortDirection === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-30" />
                        )}
                      </span>
                    )}
                  </div>
                  {/* Column resizer handle */}
                  <span
                    className="absolute top-0 right-0 h-full w-2 cursor-col-resize opacity-0 group-hover:opacity-100 flex items-center justify-center"
                    onMouseDown={(e) =>
                      onResizeStart(e, column.id, column.width)
                    }
                    aria-hidden
                  >
                    <GripVertical className="h-3 w-3 text-muted-foreground" />
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {sortedTasks.map((task, index) => (
              <tr
                key={task.id}
                onClick={() => handlePatientClick(task.patientId)}
                className={cn(
                  "hover:bg-muted/30 transition-colors cursor-pointer",
                  index % 2 === 0 ? "bg-background" : "bg-muted/10"
                )}
              >
                {visibleColumns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      densityMap[density].padding,
                      densityMap[density].text,
                      "border-r border-border last:border-r-0"
                    )}
                    style={{ width: column.width, minWidth: column.width }}
                  >
                    {column.id === "patientId" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-primary/10 text-primary font-mono font-medium">
                        {task.id}
                      </span>
                    )}
                    {column.id === "clientUhid" && (
                      <span className="font-mono text-muted-foreground">
                        {task.clientUhid || "NA"}
                      </span>
                    )}
                    {column.id === "name" && (
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="font-medium text-foreground truncate"
                          title={toTitleCase(task.name)}
                        >
                          {toTitleCase(task.name)}
                        </div>
                        {isJustCreated(task.createdAt) && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-yellow-100 text-yellow-700 border border-yellow-300 whitespace-nowrap">
                            Just Created
                          </span>
                        )}
                      </div>
                    )}
                    {column.id === "age" && (
                      <span className="text-muted-foreground">
                        {task.age}y, {task.gender === "Male" ? "M" : "F"}
                      </span>
                    )}
                    {column.id === "phone" && (
                      <span className="font-mono text-muted-foreground">
                        {task.phone || "N/A"}
                      </span>
                    )}
                    {column.id === "riskLevel" && (
                      <span
                        className={cn(
                          "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border whitespace-nowrap",
                          getRiskColor(task.riskLevel)
                        )}
                      >
                        {task.riskLevel.replace(" Risk", "")}
                      </span>
                    )}
                    {column.id === "status" && (
                      <span
                        className={cn(
                          "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap",
                          getStatusColor(task.status)
                        )}
                      >
                        {task.status}
                      </span>
                    )}
                    {column.id === "agentWorkedStatus" && (
                      <span
                        className={cn(
                          "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap border",
                          task.agentWorkedStatus?.toLowerCase() === "worked"
                            ? "bg-green-100 text-green-700 border-green-300"
                            : "bg-blue-100 text-blue-700 border-blue-300"
                        )}
                      >
                        {task.agentWorkedStatus
                          ? toTitleCase(
                              task.agentWorkedStatus.replace(/_/g, " ")
                            )
                          : "N/A"}
                      </span>
                    )}
                    {column.id === "verified" && (
                      <span
                        className={cn(
                          "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap",
                          task.is_verified
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        )}
                      >
                        {task.is_verified ? "True" : "False"}
                      </span>
                    )}
                    {column.id === "taskCount" && (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-semibold">
                        {task.taskCount}
                      </span>
                    )}
                    {column.id === "doctorInfo" && (
                      <div className="flex flex-col gap-1.5 py-1">
                        <div className="flex items-center gap-1.5">
                          <svg
                            className="w-3 h-3 shrink-0"
                            style={{ color: "#13538a" }}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                          <span
                            className="text-foreground text-xs font-semibold truncate"
                            title={toTitleCase(task.doctor)}
                          >
                            {toTitleCase(task.doctor)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border"
                            style={{
                              backgroundColor: "#e8f0f7",
                              color: "#13538a",
                              borderColor: "#13538a",
                            }}
                          >
                            {toTitleCase(task.specialty)}
                          </span>
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border"
                            style={{
                              backgroundColor: "#e8f0f7",
                              color: "#13538a",
                              borderColor: "#13538a",
                            }}
                          >
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            {task.lastVisit}
                          </span>
                        </div>
                      </div>
                    )}
                    {column.id === "diseaseCohort" && (
                      <span
                        className="truncate block"
                        title={task.diseaseCohort}
                      >
                        {task.diseaseCohort}
                      </span>
                    )}
                    {column.id === "patientTrajectory" && (
                      <span
                        className="truncate block"
                        title={task.patientTrajectory}
                      >
                        {task.patientTrajectory}
                      </span>
                    )}
                    {column.id === "patientTimeline" && (
                      <span
                        className="truncate block"
                        title={task.patientTimeline}
                      >
                        {task.patientTimeline}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {sortedTasks.length === 0 && (
          <div className="py-12 text-center text-muted-foreground">
            <p className="text-sm">No tasks found matching your criteria</p>
            {hasActiveFilters && (
              <Button
                variant="link"
                size="sm"
                onClick={resetFilters}
                className="mt-2"
              >
                Clear all filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
