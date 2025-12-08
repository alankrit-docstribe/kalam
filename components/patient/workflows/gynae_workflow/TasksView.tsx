"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Zap,
  Syringe,
  Stethoscope,
  ClipboardList,
  Trash2,
  Pencil,
  Calendar,
  Clock,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  XCircle,
  Plus,
  Bed,
  Activity,
  FlaskConical,
  Pill,
  CalendarCheck,
  UserPlus,
  Baby,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ScheduleDrawer } from "@/components/patient/v2/ScheduleDrawer";
import { AddTaskDrawer } from "@/components/patient/v2/AddTaskDrawer";
import { BillDrawer } from "@/components/patient/v2/BillDrawer";
import { DeclinedDrawer } from "@/components/patient/v2/DeclinedDrawer";
import { NegativeFeedbackDrawer } from "@/components/patient/v2/NegativeFeedbackDrawer";
import { TaskActionDrawer } from "@/components/patient/v2/TaskActionDrawer";
import { FollowUpDrawer } from "@/components/patient/v2/FollowUpDrawer";
import { ShareInfoDrawer } from "@/components/patient/v2/ShareInfoDrawer";
import { DeleteDrawer } from "@/components/patient/v2/DeleteDrawer";
import { RescheduleDrawer } from "@/components/patient/v2/RescheduleDrawer";
import { CancelDrawer } from "@/components/patient/v2/CancelDrawer";
import { CompleteAppointmentDrawer } from "@/components/patient/v2/CompleteAppointmentDrawer";
import type {
  Patient,
  TaskAction,
  Schedule,
  ScheduleOccurrence,
  WorkflowStatus,
} from "@/lib/types/patient.types";
import { useAuth } from "@/lib/context/auth-context";
import { AddTaskFloatingButton } from "@/components/patient/v1/AddTaskFloatingButton";

interface TasksViewProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

interface Task {
  id: string;
  title: string;
  status: string;
  workflow_status: string;
  actionText: string;
  description: string;
  urgency: string;
  evidence: string;
  createdAt?: Date;
}

interface TaskCategory {
  id: string;
  name: string;
  count: number;
  frequency: string;
  icon: LucideIcon;
  iconBgColor: string;
  borderColor: string;
  tasks: Task[];
}

interface TaskWithDate extends Task {
  followUpDate?: Date;
  categoryId: string;
  categoryName: string;
  icon: any;
  iconBgColor: string;
  borderColor: string;
}

interface TimeBasedCategory {
  id: string;
  name: string;
  count: number;
  tasks: TaskWithDate[];
  defaultOpen: boolean;
}

interface ActionTypeGroup {
  id: string;
  name: string;
  icon: any;
  iconBgColor: string;
  borderColor: string;
  tasks: TaskWithDate[];
}

interface WorkflowStatusVisualStyle {
  badgeBgClass: string;
  badgeTextClass: string;
  badgeBorderClass: string;
  cardBorderClass: string;
  cardHoverBorderClass: string;
}

const WORKFLOW_STATUS_COLOR_PALETTE: WorkflowStatusVisualStyle[] = [
  {
    badgeBgClass: "bg-blue-50",
    badgeTextClass: "text-blue-700",
    badgeBorderClass: "border-blue-200",
    cardBorderClass: "border-blue-200",
    cardHoverBorderClass: "hover:border-blue-400",
  },
  {
    badgeBgClass: "bg-emerald-50",
    badgeTextClass: "text-emerald-700",
    badgeBorderClass: "border-emerald-200",
    cardBorderClass: "border-emerald-200",
    cardHoverBorderClass: "hover:border-emerald-400",
  },
  {
    badgeBgClass: "bg-amber-50",
    badgeTextClass: "text-amber-700",
    badgeBorderClass: "border-amber-200",
    cardBorderClass: "border-amber-200",
    cardHoverBorderClass: "hover:border-amber-400",
  },
  {
    badgeBgClass: "bg-violet-50",
    badgeTextClass: "text-violet-700",
    badgeBorderClass: "border-violet-200",
    cardBorderClass: "border-violet-200",
    cardHoverBorderClass: "hover:border-violet-400",
  },
  {
    badgeBgClass: "bg-rose-50",
    badgeTextClass: "text-rose-700",
    badgeBorderClass: "border-rose-200",
    cardBorderClass: "border-rose-200",
    cardHoverBorderClass: "hover:border-rose-400",
  },
  {
    badgeBgClass: "bg-cyan-50",
    badgeTextClass: "text-cyan-700",
    badgeBorderClass: "border-cyan-200",
    cardBorderClass: "border-cyan-200",
    cardHoverBorderClass: "hover:border-cyan-400",
  },
  {
    badgeBgClass: "bg-indigo-50",
    badgeTextClass: "text-indigo-700",
    badgeBorderClass: "border-indigo-200",
    cardBorderClass: "border-indigo-200",
    cardHoverBorderClass: "hover:border-indigo-400",
  },
  {
    badgeBgClass: "bg-slate-100",
    badgeTextClass: "text-slate-700",
    badgeBorderClass: "border-slate-200",
    cardBorderClass: "border-slate-200",
    cardHoverBorderClass: "hover:border-slate-400",
  },
];

const DEFAULT_WORKFLOW_STATUS_STYLE: WorkflowStatusVisualStyle = {
  badgeBgClass: "bg-slate-100",
  badgeTextClass: "text-slate-700",
  badgeBorderClass: "border-slate-200",
  cardBorderClass: "border-slate-200",
  cardHoverBorderClass: "hover:border-[#13538a]",
};

const flattenWorkflowStatuses = (statuses: WorkflowStatus[] = []) => {
  const flattened: WorkflowStatus[] = [];

  const traverse = (items?: WorkflowStatus[]) => {
    if (!items || items.length === 0) return;
    items.forEach((status) => {
      flattened.push(status);
      if (status.child_statuses?.length) {
        traverse(status.child_statuses);
      }
    });
  };

  traverse(statuses);
  return flattened;
};

const normalizeStatusKey = (value?: string) => {
  if (!value) return "";
  return value
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
};

const formatTimeAgo = (date: Date) => {
  const now = Date.now();
  const diffMs = now - date.getTime();

  if (Number.isNaN(diffMs) || diffMs < 0) {
    return "Just now";
  }

  const seconds = Math.max(1, Math.floor(diffMs / 1000));
  if (seconds < 60) {
    return `${seconds} sec${seconds === 1 ? "" : "s"} ago`;
  }

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

/**
 * Map action_type to default workflow task categories
 */
function mapActionTypeToCategory(actionType: string): {
  categoryId: string;
  categoryName: string;
  icon: LucideIcon;
  iconBgColor: string;
  borderColor: string;
} {
  const type = actionType.toLowerCase();

  // IP Admission
  if (
    type.includes("ip_admission") ||
    type.includes("ip admission") ||
    type.includes("admission")
  ) {
    return {
      categoryId: "ip-admission",
      categoryName: "IP Admission",
      icon: Bed,
      iconBgColor: "bg-red-100",
      borderColor: "bg-red-500",
    };
  }

  // Radiology Test
  if (
    type.includes("radiology") ||
    type.includes("radiology_test") ||
    type.includes("imaging") ||
    type.includes("scan") ||
    type.includes("x-ray") ||
    type.includes("mri") ||
    type.includes("ct")
  ) {
    return {
      categoryId: "radiology",
      categoryName: "Radiology",
      icon: Activity,
      iconBgColor: "bg-purple-100",
      borderColor: "bg-purple-500",
    };
  }

  // Lab Test
  if (
    type.includes("lab") ||
    type.includes("lab_test") ||
    type.includes("laboratory") ||
    type.includes("test")
  ) {
    return {
      categoryId: "lab-test",
      categoryName: "Lab Test",
      icon: FlaskConical,
      iconBgColor: "bg-cyan-100",
      borderColor: "bg-cyan-500",
    };
  }

  // Medication
  if (
    type.includes("medication") ||
    type.includes("medicine") ||
    type.includes("drug") ||
    type.includes("prescription")
  ) {
    return {
      categoryId: "medication",
      categoryName: "Medication",
      icon: Pill,
      iconBgColor: "bg-green-100",
      borderColor: "bg-green-500",
    };
  }

  // Follow Up
  if (
    type.includes("follow") ||
    type.includes("followup") ||
    type.includes("follow_up") ||
    type.includes("review") ||
    type.includes("consultation")
  ) {
    return {
      categoryId: "follow-up",
      categoryName: "Follow Up",
      icon: CalendarCheck,
      iconBgColor: "bg-blue-100",
      borderColor: "bg-blue-500",
    };
  }

  // Referral
  if (type.includes("referral") || type.includes("refer")) {
    return {
      categoryId: "referral",
      categoryName: "Referral",
      icon: UserPlus,
      iconBgColor: "bg-orange-100",
      borderColor: "bg-orange-500",
    };
  }

  // Obstetrics
  if (
    type.includes("obstetrics") ||
    type.includes("obstetric") ||
    type.includes("pregnancy") ||
    type.includes("antenatal") ||
    type.includes("prenatal")
  ) {
    return {
      categoryId: "obstetrics",
      categoryName: "Obstetrics",
      icon: Baby,
      iconBgColor: "bg-pink-100",
      borderColor: "bg-pink-500",
    };
  }

  // Default - fallback to ClipboardList
  return {
    categoryId: "other",
    categoryName: "Other Tasks",
    icon: ClipboardList,
    iconBgColor: "bg-slate-100",
    borderColor: "bg-slate-500",
  };
}

export function TasksView({ patient, onPatientUpdate }: TasksViewProps) {
  const { user } = useAuth();
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [declinedDrawerOpen, setDeclinedDrawerOpen] = useState(false);
  const [negativeFeedbackDrawerOpen, setNegativeFeedbackDrawerOpen] =
    useState(false);
  const [followUpDrawerOpen, setFollowUpDrawerOpen] = useState(false);
  const [deleteDrawerOpen, setDeleteDrawerOpen] = useState(false);
  const [rescheduleDrawerOpen, setRescheduleDrawerOpen] = useState(false);
  const [cancelDrawerOpen, setCancelDrawerOpen] = useState(false);
  const [completeAppointmentDrawerOpen, setCompleteAppointmentDrawerOpen] =
    useState(false);
  const [shareInfoDrawerOpen, setShareInfoDrawerOpen] = useState(false);
  const [taskActionDrawerOpen, setTaskActionDrawerOpen] = useState(false);
  const [addTaskDrawerOpen, setAddTaskDrawerOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<{
    title: string;
    id?: string;
    actionId?: string;
    taskTypeId?: string;
    workflowId?: string;
    actionType?: string;
    appointmentId?: string;
  } | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  // Track optimistic updates: taskId -> newTitle
  const [optimisticUpdates, setOptimisticUpdates] = useState<
    Map<string, string>
  >(new Map());
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  // Track selected occurrence for each task
  const [selectedOccurrences, setSelectedOccurrences] = useState<
    Map<string, string>
  >(new Map());
  // Track expanded state for schedule sessions
  const [expandedSchedules, setExpandedSchedules] = useState<
    Map<string, boolean>
  >(new Map());
  // Track if there is at least one appointment that can be rescheduled/cancelled
  const hasScheduledOrRescheduledAppointments = useMemo(() => {
    return (patient.appointments || []).some((appointment) => {
      const status = (appointment.status || "").toLowerCase().trim();
      return status === "scheduled" || status === "rescheduled";
    });
  }, [patient.appointments]);

  useEffect(() => {
    if (!hasScheduledOrRescheduledAppointments) {
      setRescheduleDrawerOpen(false);
      setCancelDrawerOpen(false);
    }
  }, [hasScheduledOrRescheduledAppointments]);

  // Determine workflow metadata (statuses + configured task types)
  const matchedWorkflow = useMemo(() => {
    if (!patient.workflow_code || !user?.workflows) {
      // console.log("[DefaultWorkflow TasksView] Missing workflow_code or user workflows:", {
      //   workflow_code: patient.workflow_code,
      //   hasUserWorkflows: !!user?.workflows,
      //   workflowsCount: user?.workflows?.length,
      // });
      return null;
    }

    const workflow = user.workflows.find(
      (item) =>
        item.workflow_code === patient.workflow_code &&
        item.workflow_entity_type?.toLowerCase() === "patient"
    );

    // console.log("[DefaultWorkflow TasksView] Workflow matching result:", {
    //   patient_workflow_code: patient.workflow_code,
    //   matchedWorkflow: workflow?.workflow_name,
    //   statusesCount: workflow?.statuses?.length,
    //   taskTypesCount: workflow?.task_types?.length,
    //   allWorkflows: user.workflows.map((w) => ({
    //     code: w.workflow_code,
    //     entity: w.workflow_entity_type,
    //   })),
    // });

    return workflow || null;
  }, [patient.workflow_code, user?.workflows]);

  const workflowStatuses = useMemo(
    () => matchedWorkflow?.statuses || [],
    [matchedWorkflow]
  );

  const workflowStatusColorMap = useMemo(() => {
    const map = new Map<string, WorkflowStatusVisualStyle>();
    const flattenedStatuses = flattenWorkflowStatuses(workflowStatuses);

    flattenedStatuses.forEach((status, index) => {
      const paletteEntry =
        WORKFLOW_STATUS_COLOR_PALETTE[
          index % WORKFLOW_STATUS_COLOR_PALETTE.length
        ];
      const keys = [
        normalizeStatusKey(status.status_code),
        normalizeStatusKey(status.status_name),
        normalizeStatusKey(status.config?.label),
      ].filter(Boolean) as string[];

      keys.forEach((key) => {
        if (!map.has(key)) {
          map.set(key, paletteEntry);
        }
      });
    });

    if (!map.has("new")) {
      map.set(
        "new",
        WORKFLOW_STATUS_COLOR_PALETTE[0] || DEFAULT_WORKFLOW_STATUS_STYLE
      );
    }

    return map;
  }, [workflowStatuses]);

  const configuredTaskTypeOptions = useMemo(() => {
    if (!matchedWorkflow?.task_types) return [];

    return matchedWorkflow.task_types
      .filter((tt) => tt.is_active)
      .map((tt) => {
        const value = tt.code || tt.name || "";
        return {
          value,
          label: tt.name || tt.code || "",
        };
      })
      .filter((option) => option.value);
  }, [matchedWorkflow]);

  const taskTypeOptions = useMemo(() => {
    return configuredTaskTypeOptions;
  }, [configuredTaskTypeOptions]);

  // Helper function to find schedule for a task
  const findScheduleForTask = (taskTitle: string): Schedule | undefined => {
    return patient.schedules?.find(
      (schedule) => schedule.schedule_name === taskTitle
    );
  };

  // Transform patient task_actions into time-based categories
  const timeBasedCategories = useMemo((): TimeBasedCategory[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    const todayAndOverdue: TaskWithDate[] = [];
    const pending: TaskWithDate[] = [];
    const upcoming: TaskWithDate[] = [];

    // Create a set of allowed task type codes from configured task types
    const allowedTaskTypeCodes = new Set(
      configuredTaskTypeOptions.map((option) =>
        option.value.toLowerCase().trim()
      )
    );

    // Process each task action
    patient.task_actions?.forEach((action: TaskAction) => {
      // Filter: Only show tasks whose action_type matches configured task types
      const actionTypeLower = action.action_type?.toLowerCase().trim();
      if (!actionTypeLower || !allowedTaskTypeCodes.has(actionTypeLower)) {
        return;
      }

      // Filter out tasks with "not_advised" status or workflow_status
      if (
        action.status === "not_advised" ||
        action.workflow_status === "not_advised"
      ) {
        return;
      }

      const categoryMapping = mapActionTypeToCategory(action.action_type);

      // Skip medication tasks entirely
      if (categoryMapping.categoryId === "medication") {
        return;
      }

      const optimisticTitle = optimisticUpdates.get(action.action_id);
      const createdAt = action.created_at
        ? new Date(action.created_at)
        : undefined;
      const normalizedCreatedAt =
        createdAt && !Number.isNaN(createdAt.getTime()) ? createdAt : undefined;

      const task: TaskWithDate = {
        id: action.action_id,
        title:
          optimisticTitle ||
          action.title ||
          action.description ||
          "Untitled Task",
        status: action.status || "pending",
        workflow_status: action.workflow_status || "new",
        actionText: "Click to perform action",
        description: action.description || "",
        urgency: action.urgency || "medium",
        evidence: action.evidence || "",
        createdAt: normalizedCreatedAt,
        categoryId: categoryMapping.categoryId,
        categoryName: categoryMapping.categoryName,
        icon: categoryMapping.icon,
        iconBgColor: categoryMapping.iconBgColor,
        borderColor: categoryMapping.borderColor,
      };

      // Parse follow_up_date, fallback to status_action_date when follow up not set
      const schedulingDate =
        action.follow_up_date || action.status_action_date || action.due_date;
      if (schedulingDate) {
        const followUpDate = new Date(schedulingDate);
        followUpDate.setHours(0, 0, 0, 0); // Start of follow-up day
        task.followUpDate = followUpDate;

        if (followUpDate < today) {
          // Overdue tasks
          todayAndOverdue.push(task);
        } else if (followUpDate.getTime() === today.getTime()) {
          // Today's tasks
          todayAndOverdue.push(task);
        } else {
          // Future tasks
          upcoming.push(task);
        }
      } else {
        // Tasks without follow-up date go to pending
        pending.push(task);
      }
    });

    // Sort todayAndOverdue: Today's tasks first, then overdue tasks
    todayAndOverdue.sort((a, b) => {
      const aIsToday = a.followUpDate?.getTime() === today.getTime();
      const bIsToday = b.followUpDate?.getTime() === today.getTime();

      if (aIsToday && !bIsToday) return -1;
      if (!aIsToday && bIsToday) return 1;

      // Within same day category (both today or both overdue), sort by urgency
      const urgencyOrder = { high: 0, medium: 1, low: 2 };
      return (
        (urgencyOrder[a.urgency.toLowerCase() as keyof typeof urgencyOrder] ||
          1) -
        (urgencyOrder[b.urgency.toLowerCase() as keyof typeof urgencyOrder] ||
          1)
      );
    });

    // Sort upcoming by follow-up date (earliest first)
    upcoming.sort((a, b) => {
      if (!a.followUpDate || !b.followUpDate) return 0;
      return a.followUpDate.getTime() - b.followUpDate.getTime();
    });

    // Sort pending by urgency
    pending.sort((a, b) => {
      const urgencyOrder = { high: 0, medium: 1, low: 2 };
      return (
        (urgencyOrder[a.urgency.toLowerCase() as keyof typeof urgencyOrder] ||
          1) -
        (urgencyOrder[b.urgency.toLowerCase() as keyof typeof urgencyOrder] ||
          1)
      );
    });

    return [
      {
        id: "today-overdue",
        name: "Today & Overdue",
        count: todayAndOverdue.length,
        tasks: todayAndOverdue,
        defaultOpen: true,
      },
      {
        id: "pending",
        name: "Pending",
        count: pending.length,
        tasks: pending,
        defaultOpen: false,
      },
      {
        id: "upcoming",
        name: "Upcoming",
        count: upcoming.length,
        tasks: upcoming,
        defaultOpen: false,
      },
    ].filter((cat) => cat.count > 0);
  }, [patient.task_actions, optimisticUpdates, configuredTaskTypeOptions]);

  const handleTaskClick = (task: Task) => {
    const taskAction = patient.task_actions?.find(
      (action) => action.action_id === task.id
    );
    setSelectedTask({
      title: task.title,
      id: task.id,
      actionId: task.id,
      workflowId: taskAction?.workflow_type || undefined,
      actionType: taskAction?.action_type || undefined,
      appointmentId: taskAction?.associated_appointment_id || undefined,
    });
    setTaskActionDrawerOpen(true);
  };

  const handleDelete = async (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();

    const taskAction = patient.task_actions?.find(
      (action) => action.action_id === task.id
    );
    const workflowStatus = taskAction?.workflow_status?.toLowerCase();

    if (workflowStatus === "booking") {
      const { toast } = await import("sonner");
      toast.error("Tasks in booking status cannot be deleted.");
      return;
    }

    setSelectedTask({ title: task.title, id: task.id, actionId: task.id });
    setDeleteDrawerOpen(true);
  };

  const handleDeleteConfirm = async (remarks: string) => {
    // console.log(
    //   "Delete task:",
    //   selectedTask?.title,
    //   "with remarks:",
    //   remarks
    // );
    // Add delete API logic here
  };

  const handleEditTask = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditingTaskTitle("");
  };

  const handleSaveEdit = async (taskId: string) => {
    // Store the new title before clearing state
    const newTitle = editingTaskTitle;

    // Exit edit mode immediately
    setEditingTaskId(null);
    setEditingTaskTitle("");

    // Apply optimistic update - this will show the new title immediately
    setOptimisticUpdates((prev) => new Map(prev).set(taskId, newTitle));

    try {
      const { updateVisitAction } = await import(
        "@/lib/services/patient.service"
      );
      const response = await updateVisitAction(taskId, {
        title: newTitle,
      });

      console.log("Task update response:", response);

      // Success! Keep the optimistic update - no need to refetch
      // The data is now correct both locally and on the server
      const { toast } = await import("sonner");
      toast.success("Task updated successfully");
    } catch (error) {
      console.error("Failed to update task:", error);
      // On error, remove optimistic update and re-enter edit mode
      setOptimisticUpdates((prev) => {
        const next = new Map(prev);
        next.delete(taskId);
        return next;
      });
      setEditingTaskId(taskId);
      setEditingTaskTitle(newTitle);
      // Import toast dynamically
      const { toast } = await import("sonner");
      toast.error("Failed to update task. Please try again.");
    }
  };

  const handleActionSelect = (
    action:
      | "schedule"
      | "bill"
      | "declined"
      | "negative-feedback"
      | "follow-up"
      | "reschedule"
      | "cancel"
      | "complete-appointment"
      | "share-info"
  ) => {
    setTaskActionDrawerOpen(false);
    setTimeout(() => {
      if (action === "schedule") {
        setScheduleDrawerOpen(true);
      } else if (action === "bill") {
        setBillDrawerOpen(true);
      } else if (action === "declined") {
        setDeclinedDrawerOpen(true);
      } else if (action === "negative-feedback") {
        setNegativeFeedbackDrawerOpen(true);
      } else if (action === "follow-up") {
        setFollowUpDrawerOpen(true);
      } else if (action === "reschedule") {
        if (hasScheduledOrRescheduledAppointments) {
          setRescheduleDrawerOpen(true);
        }
      } else if (action === "cancel") {
        if (hasScheduledOrRescheduledAppointments) {
          setCancelDrawerOpen(true);
        }
      } else if (action === "complete-appointment") {
        setCompleteAppointmentDrawerOpen(true);
      } else if (action === "share-info") {
        setShareInfoDrawerOpen(true);
      }
    }, 150);
  };

  const handleBackToActionSelect = () => {
    // Close all action drawers
    setScheduleDrawerOpen(false);
    setBillDrawerOpen(false);
    setDeclinedDrawerOpen(false);
    setNegativeFeedbackDrawerOpen(false);
    setFollowUpDrawerOpen(false);
    setRescheduleDrawerOpen(false);
    setCancelDrawerOpen(false);
    setCompleteAppointmentDrawerOpen(false);
    setShareInfoDrawerOpen(false);
    // Reopen action selection drawer
    setTaskActionDrawerOpen(true);
  };

  const toTitleCase = (str: string) => {
    if (!str) return "";
    return str
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const formatStatusText = (status: string) => {
    if (!status) return "Unknown";
    return status
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const getWorkflowStatusStyle = (
    status: string
  ): WorkflowStatusVisualStyle => {
    const normalizedStatus = normalizeStatusKey(status);
    if (normalizedStatus && workflowStatusColorMap.has(normalizedStatus)) {
      return workflowStatusColorMap.get(normalizedStatus)!;
    }
    return DEFAULT_WORKFLOW_STATUS_STYLE;
  };

  const getStatusBadge = (status: string) => {
    const style = getWorkflowStatusStyle(status);

    return (
      <Badge
        className={`${style.badgeBgClass} ${style.badgeTextClass} border ${style.badgeBorderClass} text-[10px]`}
      >
        {formatStatusText(status)}
      </Badge>
    );
  };

  const getUrgencyColor = (urgency: string) => {
    const urgencyLower = urgency.toLowerCase();
    if (urgencyLower === "high") return "text-red-600";
    if (urgencyLower === "medium") return "text-orange-600";
    return "text-slate-600";
  };

  const handleTaskCreated = async () => {
    if (onPatientUpdate) {
      await onPatientUpdate();
    }
    setAddTaskDrawerOpen(false);
  };

  return (
    <>
      <div className="p-2.5 md:p-5 space-y-2.5 pb-20 md:pb-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm md:text-base font-semibold text-slate-900">
              Tasks & Actions
            </h3>
            <p className="text-xs md:text-sm text-slate-500">
              Track admissions, tests, medications, follow-ups and referrals
            </p>
          </div>
          <div className="hidden md:flex">
            <button
              onClick={() => setAddTaskDrawerOpen(true)}
              className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#1b67a5] to-[#0f4470] text-white shadow-lg transition hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1b67a5]"
              aria-label="Add Task"
            >
              <Plus className="w-5 h-5" />
              <span className="pointer-events-none absolute top-full mt-2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                Add Task
              </span>
            </button>
          </div>
        </div>
        {timeBasedCategories.length === 0 ? (
          <div className="flex items-center justify-center h-96 text-slate-500">
            No tasks available for this patient
          </div>
        ) : (
          timeBasedCategories.map((category) => {
            // Determine accent color for the time bucket card
            const categoryBorder = (() => {
              if (category.id === "today-overdue") return "border-red-100";
              if (category.id === "pending") return "border-yellow-200";
              return "border-blue-100";
            })();

            // Define category order: IP Admission → Radiology → Obstetrics → Lab Test → Follow Up → Referral → Other
            const categoryOrder: Record<string, number> = {
              "ip-admission": 1,
              radiology: 2,
              obstetrics: 3,
              "lab-test": 4,
              "follow-up": 5,
              referral: 6,
              other: 7,
            };

            const groupedTasks = Array.from(
              category.tasks
                .reduce((map, task) => {
                  // Skip medication tasks entirely
                  if (task.categoryId === "medication") {
                    return map;
                  }
                  if (!map.has(task.categoryId)) {
                    map.set(task.categoryId, {
                      id: task.categoryId,
                      name: task.categoryName,
                      icon: task.icon,
                      iconBgColor: task.iconBgColor,
                      borderColor: task.borderColor,
                      tasks: [],
                    });
                  }
                  map.get(task.categoryId)?.tasks.push(task);
                  return map;
                }, new Map<string, ActionTypeGroup>())
                .values()
            ).sort((a, b) => {
              const orderA = categoryOrder[a.id] || 999;
              const orderB = categoryOrder[b.id] || 999;
              return orderA - orderB;
            });

            return (
              <div
                key={category.id}
                className={`rounded-md border ${categoryBorder} bg-white shadow-sm overflow-hidden`}
              >
                <Accordion
                  type="multiple"
                  defaultValue={[category.id]}
                  className="w-full"
                >
                  <AccordionItem value={category.id} className="border-b-0">
                    <AccordionTrigger className="px-3 md:px-4 py-2 hover:no-underline hover:bg-slate-50">
                      <div className="flex items-center gap-1.5 md:gap-2.5 flex-1">
                        <div className="text-left min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] md:text-xs font-semibold text-slate-900 truncate">
                              {category.name}
                            </span>
                            <Badge
                              variant="outline"
                              className={`text-[10px] h-4 px-2 flex-shrink-0 font-semibold ${
                                category.id === "today-overdue"
                                  ? "bg-red-100 text-red-700 border-red-200"
                                  : category.id === "pending"
                                  ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                                  : "bg-blue-100 text-blue-700 border-blue-200"
                              }`}
                            >
                              {category.count}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent className="px-3 md:px-4 pb-2.5">
                      {groupedTasks.length === 0 ? (
                        <div className="text-[11px] text-slate-500">
                          No tasks available.
                        </div>
                      ) : (
                        <Accordion
                          type="multiple"
                          defaultValue={groupedTasks.map(
                            (group) => `${category.id}-${group.id}`
                          )}
                          className="space-y-3"
                        >
                          {groupedTasks.map((group) => {
                            const GroupIcon = group.icon;
                            const shouldSpanFullWidth =
                              group.tasks.length === 1;
                            return (
                              <AccordionItem
                                key={`${category.id}-${group.id}`}
                                value={`${category.id}-${group.id}`}
                                className="border border-slate-200 rounded-lg overflow-hidden hover:border-slate-300 transition-all bg-white relative"
                              >
                                {/* Colored Strip for entire accordion */}
                                <div
                                  className={`absolute left-0 top-0 bottom-0 w-1 ${group.borderColor} z-10`}
                                ></div>

                                <AccordionTrigger className="px-3 md:px-4 py-2 hover:no-underline hover:bg-slate-50/50 transition-all">
                                  <div className="flex items-center gap-2 text-left w-full pl-2">
                                    <div
                                      className={`w-8 h-8 ${group.iconBgColor} rounded-lg flex items-center justify-center shadow-sm`}
                                    >
                                      <GroupIcon className="w-4 h-4 text-slate-700" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[11px] md:text-xs font-semibold text-slate-900">
                                          {group.name}
                                        </span>
                                        <span
                                          className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-md text-[11px] font-semibold text-white ${group.borderColor} shadow-sm`}
                                        >
                                          {group.tasks.length}
                                        </span>
                                      </div>
                                      <span className="text-[10px] text-slate-500">
                                        Click to expand/collapse
                                      </span>
                                    </div>
                                  </div>
                                </AccordionTrigger>

                                <AccordionContent className="px-3 md:px-4 py-2.5 bg-slate-50/30 border-t border-slate-100">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-2.5">
                                    {group.tasks
                                      .filter((task) => {
                                        // Filter out tasks with "not_advised" status or workflow_status
                                        const isNotAdvisedStatus =
                                          task.status
                                            ?.toLowerCase()
                                            .replace(/[_\s-]/g, "") ===
                                          "notadvised";
                                        const isNotAdvisedWorkflow =
                                          task.workflow_status
                                            ?.toLowerCase()
                                            .replace(/[_\s-]/g, "") ===
                                          "notadvised";
                                        return (
                                          !isNotAdvisedStatus &&
                                          !isNotAdvisedWorkflow
                                        );
                                      })
                                      .map((task) => {
                                        // console.log("Tasks",task)
                                        const TaskIcon = task.icon;
                                        const spanClass = shouldSpanFullWidth
                                          ? "md:col-span-2"
                                          : "";
                                        const taskStatusStyle =
                                          getWorkflowStatusStyle(
                                            task.workflow_status
                                          );
                                        const isNewWorkflowStatus =
                                          normalizeStatusKey(
                                            task.workflow_status
                                          ) === "new";

                                        return (
                                          <div
                                            key={task.id}
                                            onClick={() => {
                                              if (editingTaskId !== task.id) {
                                                handleTaskClick(task);
                                              }
                                            }}
                                            className={`p-2.5 rounded-lg border transition-all cursor-pointer ${spanClass} bg-white ${taskStatusStyle.cardBorderClass} ${taskStatusStyle.cardHoverBorderClass} hover:shadow-md flex flex-col justify-between h-full overflow-hidden`}
                                          >
                                            {editingTaskId === task.id ? (
                                              <div className="mb-2">
                                                <input
                                                  type="text"
                                                  value={editingTaskTitle}
                                                  onChange={(e) =>
                                                    setEditingTaskTitle(
                                                      e.target.value
                                                    )
                                                  }
                                                  onClick={(e) =>
                                                    e.stopPropagation()
                                                  }
                                                  className="w-full text-[11px] md:text-xs text-slate-900 px-2 py-1 border rounded mb-2"
                                                  autoFocus
                                                />
                                                <div className="flex gap-2">
                                                  <Button
                                                    size="sm"
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      handleSaveEdit(task.id);
                                                    }}
                                                    className="h-6 px-2 text-[11px] bg-[#13538a] hover:bg-[#0f4470]"
                                                  >
                                                    Save
                                                  </Button>
                                                  <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      handleCancelEdit();
                                                    }}
                                                    className="h-6 px-2 text-[11px]"
                                                  >
                                                    Cancel
                                                  </Button>
                                                </div>
                                              </div>
                                            ) : (
                                              <>
                                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                                  <div className="flex-1 min-w-0 group">
                                                    <div className="flex items-center gap-1.5">
                                                      <div
                                                        className={`w-6 h-6 ${task.iconBgColor} rounded-md flex items-center justify-center flex-shrink-0 shadow-sm`}
                                                      >
                                                        <TaskIcon className="w-3 h-3 text-slate-700" />
                                                      </div>
                                                      <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-1.5">
                                                          <div className="text-[11px] md:text-xs text-slate-900 font-medium">
                                                            {toTitleCase(
                                                              task.title
                                                            )}
                                                          </div>
                                                          <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={(e) =>
                                                              handleEditTask(
                                                                e,
                                                                task
                                                              )
                                                            }
                                                            className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200 flex-shrink-0"
                                                          >
                                                            <Pencil className="w-3 h-3 text-slate-600" />
                                                          </Button>
                                                        </div>
                                                        <div className="text-[10px] text-slate-500">
                                                          {task.categoryName}
                                                        </div>
                                                      </div>
                                                    </div>
                                                    {task.description &&
                                                      task.description !==
                                                        task.title && (
                                                        <div className="text-[11px] text-slate-600 mt-1 ml-8">
                                                          {task.description}
                                                        </div>
                                                      )}
                                                    {isNewWorkflowStatus &&
                                                      task.createdAt && (
                                                        <div className="ml-8 mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-medium text-emerald-700 shadow-sm">
                                                          <Clock className="h-3 w-3" />
                                                          <span>
                                                            {formatTimeAgo(
                                                              task.createdAt
                                                            )}
                                                          </span>
                                                        </div>
                                                      )}
                                                    {task.followUpDate && (
                                                      <div className="ml-8 mt-2 inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-medium text-blue-700">
                                                        <Calendar className="h-3 w-3" />
                                                        <span>Follow-up</span>
                                                        <span className="font-semibold tracking-tight text-blue-900">
                                                          {task.followUpDate.toLocaleDateString(
                                                            undefined,
                                                            {
                                                              day: "2-digit",
                                                              month: "short",
                                                              year: "numeric",
                                                            }
                                                          )}
                                                        </span>
                                                      </div>
                                                    )}
                                                    {(() => {
                                                      const schedule =
                                                        findScheduleForTask(
                                                          task.title
                                                        );
                                                      if (
                                                        schedule?.occurrences &&
                                                        schedule.occurrences
                                                          .length > 0
                                                      ) {
                                                        const isExpanded =
                                                          expandedSchedules.get(
                                                            task.id
                                                          ) || false;
                                                        const selectedOccurrenceId =
                                                          selectedOccurrences.get(
                                                            task.id
                                                          );
                                                        const selectedOccurrence =
                                                          schedule.occurrences.find(
                                                            (occ) =>
                                                              occ.id ===
                                                              selectedOccurrenceId
                                                          );

                                                        return (
                                                          <div className="mt-3 ml-8">
                                                            {/* Header with progress bar */}
                                                            <div className="mb-2">
                                                              <div className="flex items-center justify-between mb-1.5">
                                                                <span className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide">
                                                                  Schedule
                                                                  Sessions
                                                                </span>
                                                                <div className="flex items-center gap-1.5">
                                                                  <span className="text-[10px] font-medium text-slate-600">
                                                                    {schedule.completed_sessions ||
                                                                      0}
                                                                    /
                                                                    {schedule.total_sessions ||
                                                                      0}
                                                                  </span>
                                                                  <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                                    <div
                                                                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
                                                                      style={{
                                                                        width: `${
                                                                          ((schedule.completed_sessions ||
                                                                            0) /
                                                                            (schedule.total_sessions ||
                                                                              1)) *
                                                                          100
                                                                        }%`,
                                                                      }}
                                                                    />
                                                                  </div>
                                                                </div>
                                                              </div>
                                                            </div>

                                                            {/* Collapsible Sessions */}
                                                            <div className="rounded-lg border border-slate-200 bg-gradient-to-br from-white to-slate-50 overflow-hidden shadow-sm">
                                                              <button
                                                                onClick={(
                                                                  e
                                                                ) => {
                                                                  e.stopPropagation();
                                                                  setExpandedSchedules(
                                                                    (prev) => {
                                                                      const next =
                                                                        new Map(
                                                                          prev
                                                                        );
                                                                      next.set(
                                                                        task.id,
                                                                        !isExpanded
                                                                      );
                                                                      return next;
                                                                    }
                                                                  );
                                                                }}
                                                                className="w-full px-3 py-2 flex items-center justify-between hover:bg-slate-100/50 transition-colors"
                                                              >
                                                                <div className="flex items-center gap-2">
                                                                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-sm">
                                                                    <Calendar className="w-3.5 h-3.5 text-white" />
                                                                  </div>
                                                                  <div className="text-left">
                                                                    <div className="text-[11px] font-semibold text-slate-900">
                                                                      {selectedOccurrence
                                                                        ? `Session ${selectedOccurrence.session_number}`
                                                                        : "Select Session"}
                                                                    </div>
                                                                    {selectedOccurrence && (
                                                                      <div className="text-[10px] text-slate-500">
                                                                        {new Date(
                                                                          selectedOccurrence.scheduled_date
                                                                        ).toLocaleDateString(
                                                                          "en-US",
                                                                          {
                                                                            month:
                                                                              "short",
                                                                            day: "numeric",
                                                                            year: "numeric",
                                                                          }
                                                                        )}{" "}
                                                                        •{" "}
                                                                        {
                                                                          selectedOccurrence.scheduled_time
                                                                        }
                                                                      </div>
                                                                    )}
                                                                  </div>
                                                                </div>
                                                                <div className="flex items-center gap-2">
                                                                  <Badge
                                                                    className={`text-[9px] px-1.5 py-0 h-4 ${
                                                                      !selectedOccurrence
                                                                        ? "bg-slate-100 text-slate-600"
                                                                        : ""
                                                                    }`}
                                                                  >
                                                                    {
                                                                      schedule
                                                                        .occurrences
                                                                        .length
                                                                    }{" "}
                                                                    {schedule
                                                                      .occurrences
                                                                      .length ===
                                                                    1
                                                                      ? "session"
                                                                      : "sessions"}
                                                                  </Badge>
                                                                  {isExpanded ? (
                                                                    <ChevronUp className="w-4 h-4 text-slate-400" />
                                                                  ) : (
                                                                    <ChevronDown className="w-4 h-4 text-slate-400" />
                                                                  )}
                                                                </div>
                                                              </button>

                                                              {/* Sessions List */}
                                                              {isExpanded && (
                                                                <div className="border-t border-slate-200 bg-white/50">
                                                                  <div className="max-h-48 overflow-y-auto">
                                                                    {schedule.occurrences.map(
                                                                      (
                                                                        occurrence,
                                                                        index
                                                                      ) => {
                                                                        const isSelected =
                                                                          occurrence.id ===
                                                                          selectedOccurrenceId;
                                                                        const status =
                                                                          occurrence.status.toLowerCase();

                                                                        const statusConfig =
                                                                          {
                                                                            scheduled:
                                                                              {
                                                                                icon: Circle,
                                                                                color:
                                                                                  "text-cyan-600",
                                                                                bg: "bg-cyan-50",
                                                                                border:
                                                                                  "border-cyan-200",
                                                                              },
                                                                            completed:
                                                                              {
                                                                                icon: CheckCircle2,
                                                                                color:
                                                                                  "text-blue-600",
                                                                                bg: "bg-blue-50",
                                                                                border:
                                                                                  "border-blue-200",
                                                                              },
                                                                            cancelled:
                                                                              {
                                                                                icon: XCircle,
                                                                                color:
                                                                                  "text-red-600",
                                                                                bg: "bg-red-50",
                                                                                border:
                                                                                  "border-red-200",
                                                                              },
                                                                          }[
                                                                            status
                                                                          ] || {
                                                                            icon: Circle,
                                                                            color:
                                                                              "text-slate-600",
                                                                            bg: "bg-slate-50",
                                                                            border:
                                                                              "border-slate-200",
                                                                          };

                                                                        const StatusIcon =
                                                                          statusConfig.icon;

                                                                        return (
                                                                          <button
                                                                            key={
                                                                              occurrence.id
                                                                            }
                                                                            onClick={(
                                                                              e
                                                                            ) => {
                                                                              e.stopPropagation();
                                                                              setSelectedOccurrences(
                                                                                (
                                                                                  prev
                                                                                ) => {
                                                                                  const next =
                                                                                    new Map(
                                                                                      prev
                                                                                    );
                                                                                  if (
                                                                                    isSelected
                                                                                  ) {
                                                                                    next.delete(
                                                                                      task.id
                                                                                    );
                                                                                  } else {
                                                                                    next.set(
                                                                                      task.id,
                                                                                      occurrence.id
                                                                                    );
                                                                                  }
                                                                                  return next;
                                                                                }
                                                                              );
                                                                            }}
                                                                            className={`w-full px-3 py-2.5 flex items-start gap-2.5 hover:bg-slate-50 transition-all ${
                                                                              index !==
                                                                              schedule
                                                                                .occurrences
                                                                                .length -
                                                                                1
                                                                                ? "border-b border-slate-100"
                                                                                : ""
                                                                            } ${
                                                                              isSelected
                                                                                ? "bg-blue-50/50 border-l-2 border-l-blue-500"
                                                                                : ""
                                                                            }`}
                                                                          >
                                                                            <div
                                                                              className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center ${statusConfig.bg} ${statusConfig.border} border`}
                                                                            >
                                                                              <StatusIcon
                                                                                className={`w-3 h-3 ${statusConfig.color}`}
                                                                              />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0 text-left">
                                                                              <div className="flex items-center justify-between gap-2 mb-0.5">
                                                                                <span className="text-[11px] font-semibold text-slate-900">
                                                                                  Session{" "}
                                                                                  {
                                                                                    occurrence.session_number
                                                                                  }
                                                                                </span>
                                                                                <Badge
                                                                                  className={`text-[9px] px-1.5 py-0 h-4 ${statusConfig.bg} ${statusConfig.color} border ${statusConfig.border}`}
                                                                                >
                                                                                  {occurrence.status.toLowerCase()}
                                                                                </Badge>
                                                                              </div>
                                                                              <div className="flex items-center gap-3 text-[10px] text-slate-600">
                                                                                <div className="flex items-center gap-1">
                                                                                  <Calendar className="w-3 h-3" />
                                                                                  <span>
                                                                                    {new Date(
                                                                                      occurrence.scheduled_date
                                                                                    ).toLocaleDateString(
                                                                                      "en-US",
                                                                                      {
                                                                                        month:
                                                                                          "short",
                                                                                        day: "numeric",
                                                                                      }
                                                                                    )}
                                                                                  </span>
                                                                                </div>
                                                                                <div className="flex items-center gap-1">
                                                                                  <Clock className="w-3 h-3" />
                                                                                  <span>
                                                                                    {
                                                                                      occurrence.scheduled_time
                                                                                    }
                                                                                  </span>
                                                                                </div>
                                                                              </div>
                                                                            </div>
                                                                          </button>
                                                                        );
                                                                      }
                                                                    )}
                                                                  </div>
                                                                </div>
                                                              )}
                                                            </div>
                                                          </div>
                                                        );
                                                      }
                                                      return null;
                                                    })()}
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    {getStatusBadge(
                                                      task.workflow_status
                                                    )}
                                                  </div>
                                                </div>
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1.5 border-t border-slate-100 mt-auto">
                                                  <div className="flex flex-wrap items-center gap-1.5 ml-0 sm:ml-8">
                                                    <span
                                                      className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                                                        task.urgency.toLowerCase() ===
                                                        "high"
                                                          ? "bg-red-50 text-red-700"
                                                          : task.urgency.toLowerCase() ===
                                                            "medium"
                                                          ? "bg-orange-50 text-orange-700"
                                                          : "bg-slate-100 text-slate-700"
                                                      }`}
                                                    >
                                                      {task.urgency
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        task.urgency.slice(
                                                          1
                                                        )}{" "}
                                                      Priority
                                                    </span>
                                                    <Button
                                                      size="sm"
                                                      onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleTaskClick(task);
                                                      }}
                                                      className="h-6 px-2.5 text-[11px] bg-[#13538a] hover:bg-[#0f4470] text-white shadow-sm whitespace-nowrap"
                                                    >
                                                      {task.actionText}
                                                    </Button>
                                                    <Button
                                                      size="sm"
                                                      variant="outline"
                                                      onClick={(e) => {
                                                        void handleDelete(
                                                          e,
                                                          task
                                                        );
                                                      }}
                                                      className="h-6 px-2 text-[11px] border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 hover:text-red-700 whitespace-nowrap"
                                                    >
                                                      <Trash2 className="w-3 h-3 mr-1" />
                                                      Delete
                                                    </Button>
                                                  </div>
                                                </div>
                                              </>
                                            )}
                                          </div>
                                        );
                                      })}
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            );
                          })}
                        </Accordion>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            );
          })
        )}
      </div>

      <AddTaskDrawer
        open={addTaskDrawerOpen}
        onClose={() => setAddTaskDrawerOpen(false)}
        patientId={patient.patient_id}
        existingTaskTypes={taskTypeOptions}
        onTaskCreated={handleTaskCreated}
      />

      <AddTaskFloatingButton onAddTask={() => setAddTaskDrawerOpen(true)} />

      {/* Task Action Drawer */}
      <TaskActionDrawer
        open={taskActionDrawerOpen}
        onClose={() => setTaskActionDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onActionSelect={handleActionSelect}
        hasAppointment={hasScheduledOrRescheduledAppointments}
      />
      <ShareInfoDrawer
        open={shareInfoDrawerOpen}
        onClose={() => setShareInfoDrawerOpen(false)}
        onBack={handleBackToActionSelect}
        taskTitle={selectedTask?.title || ""}
        patientName={patient.phi?.name}
        patientPhone={patient.phi?.phone}
      />

      {/* Schedule Drawer */}
      <ScheduleDrawer
        open={scheduleDrawerOpen}
        onClose={() => setScheduleDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        patientId={patient.patient_id}
        visitActionId={selectedTask?.actionId || ""}
        taskTypeId={selectedTask?.taskTypeId}
        workflowId={selectedTask?.workflowId}
        actionType={selectedTask?.actionType}
        onScheduleCreated={onPatientUpdate}
        taskActions={patient.task_actions || []}
      />

      {/* Bill Drawer */}
      <BillDrawer
        open={billDrawerOpen}
        onClose={() => setBillDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        patientId={patient.patient_id}
        taskId={selectedTask?.actionId}
        taskName={selectedTask?.title}
        taskActions={patient.task_actions || []}
      />

      {/* Declined Drawer */}
      <DeclinedDrawer
        open={declinedDrawerOpen}
        onClose={() => setDeclinedDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        patientId={patient.patient_id}
        taskId={selectedTask?.actionId}
        taskName={selectedTask?.title}
        taskActions={patient.task_actions || []}
        onBack={handleBackToActionSelect}
      />

      {/* Negative Feedback Drawer */}
      <NegativeFeedbackDrawer
        open={negativeFeedbackDrawerOpen}
        onClose={() => setNegativeFeedbackDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
      />

      {/* Follow Up Drawer */}
      <FollowUpDrawer
        open={followUpDrawerOpen}
        onClose={() => setFollowUpDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        workflowStatuses={workflowStatuses}
        patientId={patient.patient_id}
        taskId={selectedTask?.actionId}
        taskName={selectedTask?.title}
        taskActions={patient.task_actions || []}
        taskTypes={matchedWorkflow?.task_types || []}
      />

      {/* Delete Drawer */}
      <DeleteDrawer
        open={deleteDrawerOpen}
        onClose={() => setDeleteDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onDelete={handleDeleteConfirm}
        patientId={patient.patient_id}
        taskId={selectedTask?.actionId}
        taskName={selectedTask?.title}
      />

      {/* Reschedule Drawer */}
      <RescheduleDrawer
        open={rescheduleDrawerOpen}
        onClose={() => setRescheduleDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        appointments={patient.appointments || []}
        onRescheduled={onPatientUpdate}
        patientId={patient.patient_id}
      />

      {/* Cancel Drawer */}
      <CancelDrawer
        open={cancelDrawerOpen}
        onClose={() => setCancelDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        appointments={patient.appointments || []}
        onCancelled={onPatientUpdate}
      />

      {/* Complete Appointment Drawer */}
      <CompleteAppointmentDrawer
        open={completeAppointmentDrawerOpen}
        onClose={() => setCompleteAppointmentDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
        onBack={handleBackToActionSelect}
        appointments={patient.appointments || []}
        taskActions={patient.task_actions || []}
        patientId={patient.patient_id}
        onCompleted={onPatientUpdate}
      />
    </>
  );
}
