"use client";

import { useState, useMemo } from "react";
import {
  Zap,
  Syringe,
  Stethoscope,
  ClipboardList,
  Trash2,
  Pencil,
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
import { BillDrawer } from "@/components/patient/v2/BillDrawer";
import { DeclinedDrawer } from "@/components/patient/v2/DeclinedDrawer";
import { NegativeFeedbackDrawer } from "@/components/patient/v2/NegativeFeedbackDrawer";
import { TaskActionDrawer } from "@/components/patient/v2/TaskActionDrawer";
import { FollowUpDrawer } from "@/components/patient/v2/FollowUpDrawer";
import { DeleteDrawer } from "@/components/patient/v2/DeleteDrawer";
import { RescheduleDrawer } from "@/components/patient/v2/RescheduleDrawer";
import { CancelDrawer } from "@/components/patient/v2/CancelDrawer";
import type { Patient, TaskAction } from "@/lib/types/patient.types";

interface TasksViewProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

interface Task {
  id: string;
  title: string;
  status: string;
  actionText: string;
  description: string;
  urgency: string;
  evidence: string;
}

interface TaskCategory {
  id: string;
  name: string;
  count: number;
  frequency: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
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

/**
 * Map action_type to cancer workflow task categories
 */
function mapActionTypeToCategory(actionType: string): {
  categoryId: string;
  categoryName: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  icon: LucideIcon;
  iconBgColor: string;
  borderColor: string;
} {
  const type = actionType.toLowerCase();

  // Radiation
  if (
    type.includes("radiation") ||
    type.includes("rt") ||
    type.includes("vmat")
  ) {
    return {
      categoryId: "radiation",
      categoryName: "Radiation",
      icon: Zap,
      iconBgColor: "bg-purple-100",
      borderColor: "border-l-purple-500",
    };
  }

  // Chemotherapy
  if (type.includes("chemo") || type.includes("chemotherapy")) {
    return {
      categoryId: "chemotherapy",
      categoryName: "Chemotherapy",
      icon: Syringe,
      iconBgColor: "bg-blue-100",
      borderColor: "border-l-blue-500",
    };
  }

  // Doctor Review
  if (
    type.includes("doctor") ||
    type.includes("review") ||
    type.includes("consultation") ||
    type.includes("follow-up") ||
    type.includes("followup")
  ) {
    return {
      categoryId: "doctor-review",
      categoryName: "Doctor Review",
      icon: Stethoscope,
      iconBgColor: "bg-blue-100",
      borderColor: "border-l-blue-500",
    };
  }

  // Investigation (default for everything else)
  return {
    categoryId: "investigation",
    categoryName: "Investigations",
    icon: ClipboardList,
    iconBgColor: "bg-cyan-100",
    borderColor: "border-l-cyan-500",
  };
}

export function TasksView({ patient, onPatientUpdate }: TasksViewProps) {
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [declinedDrawerOpen, setDeclinedDrawerOpen] = useState(false);
  const [negativeFeedbackDrawerOpen, setNegativeFeedbackDrawerOpen] =
    useState(false);
  const [followUpDrawerOpen, setFollowUpDrawerOpen] = useState(false);
  const [deleteDrawerOpen, setDeleteDrawerOpen] = useState(false);
  const [rescheduleDrawerOpen, setRescheduleDrawerOpen] = useState(false);
  const [cancelDrawerOpen, setCancelDrawerOpen] = useState(false);
  const [taskActionDrawerOpen, setTaskActionDrawerOpen] = useState(false);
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

  // Transform patient task_actions into time-based categories
  const timeBasedCategories = useMemo((): TimeBasedCategory[] => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Start of today

    const todayAndOverdue: TaskWithDate[] = [];
    const pending: TaskWithDate[] = [];
    const upcoming: TaskWithDate[] = [];

    // Process each task action
    patient.task_actions?.forEach((action: TaskAction) => {
      const categoryMapping = mapActionTypeToCategory(action.action_type);
      const optimisticTitle = optimisticUpdates.get(action.action_id);

      const task: TaskWithDate = {
        id: action.action_id,
        title:
          optimisticTitle ||
          action.title ||
          action.description ||
          "Untitled Task",
        status: action.status || "pending",
        actionText: "Click to perform action",
        description: action.description || "",
        urgency: action.urgency || "medium",
        evidence: action.evidence || "",
        categoryId: categoryMapping.categoryId,
        categoryName: categoryMapping.categoryName,
        icon: categoryMapping.icon,
        iconBgColor: categoryMapping.iconBgColor,
        borderColor: categoryMapping.borderColor,
      };

      // Parse follow_up_date, fallback to due_date when follow up not set
      const schedulingDate = action.follow_up_date || action.due_date;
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
  }, [patient.task_actions, optimisticUpdates]);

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

  const handleDelete = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id });
    setDeleteDrawerOpen(true);
  };

  const handleDeleteConfirm = async (remarks: string) => {
    console.log(
      "Delete task:",
      selectedTask?.title,
      "with remarks:",
      remarks
    );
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
      await updateVisitAction(taskId, {
        title: newTitle,
      });

      // Success! Keep the optimistic update - no need to refetch
      // The data is now correct both locally and on the server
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
  ) => {
    setTaskActionDrawerOpen(false);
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
      setRescheduleDrawerOpen(true);
    } else if (action === "cancel") {
      setCancelDrawerOpen(true);
    }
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
    // Reopen action selection drawer
    setTaskActionDrawerOpen(true);
  };

  const formatStatusText = (status: string) => {
    if (!status) return "Unknown";
    return status
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .split(" ")
      .filter(Boolean)
      .map(
        (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      )
      .join(" ");
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status?.toLowerCase?.() || "";
    const statusStyles: Record<string, string> = {
      completed: "bg-blue-100 text-blue-700",
      pending: "bg-yellow-100 text-yellow-700",
      scheduled: "bg-cyan-100 text-cyan-700",
      "in progress": "bg-purple-100 text-purple-700",
      inprogress: "bg-purple-100 text-purple-700",
      declined: "bg-orange-100 text-orange-700",
      cancelled: "bg-red-100 text-red-700",
      canceled: "bg-red-100 text-red-700",
      rescheduled: "bg-amber-100 text-amber-700",
    };

    const className =
      statusStyles[statusLower] ||
      statusStyles[formatStatusText(status).toLowerCase()] ||
      "bg-slate-100 text-slate-700";

    return (
      <Badge className={`${className} hover:bg-opacity-90 text-[10px]`}>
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

  return (
      <>
        <div className="p-2.5 md:p-5 space-y-2.5">
          {timeBasedCategories.length === 0 ? (
            <div className="flex items-center justify-center h-96 text-slate-500">
              No tasks available for this patient
            </div>
          ) : (
            timeBasedCategories.map((category) => {
              // Determine border color based on category type
              const getBorderColor = () => {
                if (category.id === "today-overdue") return "border-l-red-500";
                if (category.id === "pending") return "border-l-yellow-500";
                return "border-l-blue-500";
              };

              const groupedTasks = Array.from(
                category.tasks
                  .reduce((map, task) => {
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
              );

              return (
                <div
                  key={category.id}
                  className={`border-l-4 ${getBorderColor()} rounded-md border bg-white shadow-sm overflow-hidden`}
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
                                    className={`absolute left-0 top-0 bottom-0 w-1 ${group.borderColor.replace(
                                      "border-l-",
                                      "bg-"
                                    )} z-10`}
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
                                            className={`inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-md text-[11px] font-semibold text-white ${group.borderColor.replace(
                                              "border-l-",
                                              "bg-"
                                            )} shadow-sm`}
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
                                      {group.tasks.map((task) => {
                                        const TaskIcon = task.icon;
                                        const spanClass = shouldSpanFullWidth
                                          ? "md:col-span-2"
                                          : "";

                                        return (
                                          <div
                                            key={task.id}
                                            onClick={() => {
                                              if (editingTaskId !== task.id) {
                                                handleTaskClick(task);
                                              }
                                            }}
                                            className={`p-2.5 rounded-lg border transition-all cursor-pointer ${spanClass} bg-white border-slate-200 hover:border-[#13538a] hover:shadow-md flex flex-col justify-between h-full`}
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
                                                            {task.title}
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
                                                    {task.followUpDate && (
                                                      <div className="text-[11px] text-slate-500 mt-1 ml-8 flex items-center gap-1">
                                                        <span className="font-medium">
                                                          Follow-up:
                                                        </span>
                                                        <span>
                                                          {task.followUpDate.toLocaleDateString()}
                                                        </span>
                                                      </div>
                                                    )}
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    {getStatusBadge(
                                                      task.status
                                                    )}
                                                  </div>
                                                </div>
                                                <div className="flex items-center justify-between gap-2.5 pt-1.5 border-t border-slate-100 mt-auto">
                                                  <div className="flex items-center gap-1.5 ml-8">
                                                    <span
                                                      className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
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
                                                      className="h-6 px-2.5 text-[11px] bg-[#13538a] hover:bg-[#0f4470] text-white shadow-sm"
                                                    >
                                                      {task.actionText}
                                                    </Button>
                                                  </div>
                                                  <div className="flex items-center gap-1.5">
                                                    <Button
                                                      size="sm"
                                                      variant="outline"
                                                      onClick={(e) =>
                                                        handleDelete(e, task)
                                                      }
                                                      className="h-6 px-2 text-[11px] border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 hover:text-red-700"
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

        {/* Task Action Drawer */}
        <TaskActionDrawer
          open={taskActionDrawerOpen}
          onClose={() => setTaskActionDrawerOpen(false)}
          taskTitle={selectedTask?.title || ""}
          onActionSelect={handleActionSelect}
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
          workflowStatuses={patient.workflows?.[0]?.statuses || []}
          patientId={patient.patient_id}
          taskId={selectedTask?.actionId}
          taskName={selectedTask?.title}
          taskActions={patient.task_actions || []}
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
      </>
  );
}
