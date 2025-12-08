"use client";

import { useState, useMemo } from "react";
import {
  Zap,
  Syringe,
  Stethoscope,
  ClipboardList,
  Trash2,
  Pencil,
  CheckSquare,
  Square,
  Plus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AddTaskDrawer } from "./AddTaskDrawer";
import { ScheduleDrawer } from "./ScheduleDrawer";
import { BillDrawer } from "./BillDrawer";
import { DeclinedDrawer } from "./DeclinedDrawer";
import { NegativeFeedbackDrawer } from "./NegativeFeedbackDrawer";
import { TaskActionDrawer } from "./TaskActionDrawer";
import { FollowUpDrawer } from "./FollowUpDrawer";
import { ShareInfoDrawer } from "./ShareInfoDrawer";
import { DeleteDrawer } from "./DeleteDrawer";
import { RescheduleDrawer } from "./RescheduleDrawer";
import { CancelDrawer } from "./CancelDrawer";
import { CompleteAppointmentDrawer } from "./CompleteAppointmentDrawer";
import type { Patient } from "@/lib/types/patient.types";
import { useAuth } from "@/lib/context/auth-context";
import { AddTaskFloatingButton } from "@/components/patient/v1/AddTaskFloatingButton";

interface TasksViewProps {
  patient: Patient;
  onPatientUpdate?: () => Promise<void>;
}

interface Task {
  id: number;
  title: string;
  status: string;
  actionText: string;
}

interface TaskCategory {
  id: string;
  name: string;
  count: number;
  frequency: string;
  icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  icon: React.ComponentType<{ className?: string }>;
  iconBgColor: string;
  borderColor: string;
  tasks: Task[];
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
    id?: number;
    actionId?: string;
    taskTypeId?: string;
    workflowId?: string;
    actionType?: string;
    appointmentId?: string;
  } | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<number>>(
    new Set()
  );
  const [selectionMode, setSelectionMode] = useState<string | null>(null); // category id when in selection mode
  // Track optimistic updates: taskId -> newTitle
  const [optimisticUpdates, setOptimisticUpdates] = useState<
    Map<number, string>
  >(new Map());

  // Get workflow statuses from auth context based on patient's workflow_code
  const workflowStatuses = useMemo(() => {
    if (!patient.workflow_code || !user?.workflows) {
      // console.log('[TasksView] Missing workflow_code or user workflows:', {
      //   workflow_code: patient.workflow_code,
      //   hasUserWorkflows: !!user?.workflows,
      //   workflowsCount: user?.workflows?.length
      // });
      return [];
    }

    // Find the matching workflow by workflow_code and entity_type
    const matchedWorkflow = user.workflows.find(
      (workflow) =>
        workflow.workflow_code === patient.workflow_code &&
        workflow.workflow_entity_type?.toLowerCase() === "patient"
    );

    // console.log('[TasksView] Workflow matching result:', {
    //   patient_workflow_code: patient.workflow_code,
    //   matchedWorkflow: matchedWorkflow?.workflow_name,
    //   statusesCount: matchedWorkflow?.statuses?.length,
    //   allWorkflows: user.workflows.map(w => ({ code: w.workflow_code, entity: w.workflow_entity_type }))
    // });

    return matchedWorkflow?.statuses || [];
  }, [patient.workflow_code, user?.workflows]);

  // Transform patient task_actions to taskCategories format
  const taskCategories = useMemo((): TaskCategory[] => {
    // Group tasks by action_type or workflow_type
    const categories = new Map<string, TaskCategory>();

    patient.task_actions?.forEach((action) => {
      // Filter out tasks with status or workflow_status "not_advised"
      if (
        action.status === "not_advised" ||
        action.workflow_status === "not_advised"
      ) {
        return;
      }

      const categoryKey = action.action_type || action.workflow_type || "other";

      if (!categories.has(categoryKey)) {
        // Determine icon and styling based on category
        let icon = ClipboardList;
        let iconBgColor = "bg-gray-100";
        let borderColor = "border-l-gray-500";

        if (categoryKey.toLowerCase().includes("radiation")) {
          icon = Zap;
          iconBgColor = "bg-purple-100";
          borderColor = "border-l-purple-500";
        } else if (categoryKey.toLowerCase().includes("chemo")) {
          icon = Syringe;
          iconBgColor = "bg-blue-100";
          borderColor = "border-l-blue-500";
        } else if (
          categoryKey.toLowerCase().includes("doctor") ||
          categoryKey.toLowerCase().includes("review")
        ) {
          icon = Stethoscope;
          iconBgColor = "bg-green-100";
          borderColor = "border-l-green-500";
        }

        categories.set(categoryKey, {
          id: categoryKey,
          name: action.action_type || "Other Tasks",
          count: 0,
          frequency: "As needed",
          icon,
          iconBgColor,
          borderColor,
          tasks: [],
        });
      }

      const category = categories.get(categoryKey)!;
      category.count++;
      const taskId = parseInt(action.action_id) || 0;
      // Use optimistic update if available, otherwise use API data
      const optimisticTitle = optimisticUpdates.get(taskId);
      category.tasks.push({
        id: taskId,
        title:
          optimisticTitle ||
          action.title ||
          action.description ||
          "Untitled Task",
        status: action.status || "",
        actionText: action.action_type || "",
      });
    });

    return Array.from(categories.values());
  }, [patient.task_actions, optimisticUpdates]);

  const taskTypeOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: { label: string; value: string }[] = [];

    (patient.task_actions || [])
      .map((action) => action.action_type)
      .filter((type): type is string => Boolean(type))
      .forEach((type) => {
        if (!seen.has(type)) {
          seen.add(type);
          options.push({ label: type, value: type });
        }
      });

    return options;
  }, [patient.task_actions]);

  const handleTaskClick = (task: Task) => {
    // Find the original task action to get appointment_id
    const taskAction = patient.task_actions?.find(
      (action) => action.action_id === task.id.toString()
    );
    setSelectedTask({
      title: task.title,
      id: task.id,
      actionId: task.id.toString(),
      appointmentId: taskAction?.associated_appointment_id || undefined,
    });
    setTaskActionDrawerOpen(true);
  };

  const handleScheduleClick = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    // Find the original task action to get workflow_id and action_type
    const taskAction = patient.task_actions?.find(
      (action) => action.action_id === task.id.toString()
    );
    setSelectedTask({
      title: task.title,
      id: task.id,
      actionId: task.id.toString(),
      workflowId: taskAction?.workflow_type || undefined,
      actionType: taskAction?.action_type || undefined,
    });
    setScheduleDrawerOpen(true);
  };

  const handleDelete = async (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();

    const taskAction = patient.task_actions?.find(
      (action) => action.action_id === task.id.toString()
    );
    const workflowStatus = taskAction?.workflow_status?.toLowerCase();

    if (workflowStatus === "booking") {
      const { toast } = await import("sonner");
      toast.error("Tasks in booking status cannot be deleted.");
      return;
    }

    setSelectedTask({
      title: task.title,
      id: task.id,
      actionId: task.id.toString(),
    });
    setDeleteDrawerOpen(true);
  };

  // const handleDeleteConfirm = async (remarks: string) => {
  //   console.log("Delete task:", selectedTask?.title, "with remarks:", remarks);
  //   // Add delete API logic here
  // };

  const handleEditTask = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditingTaskTitle("");
  };

  const handleSaveEdit = async (taskId: number) => {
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
      await updateVisitAction(taskId.toString(), {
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

  const handleToggleTaskSelection = (taskId: number) => {
    setSelectedTaskIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const handleSelectAllInCategory = (categoryId: string) => {
    const category = taskCategories.find((cat) => cat.id === categoryId);
    if (!category) return;

    setSelectedTaskIds((prev) => {
      const newSet = new Set(prev);
      category.tasks.forEach((task) => newSet.add(task.id));
      return newSet;
    });
  };

  const handleDeselectAllInCategory = (categoryId: string) => {
    const category = taskCategories.find((cat) => cat.id === categoryId);
    if (!category) return;

    setSelectedTaskIds((prev) => {
      const newSet = new Set(prev);
      category.tasks.forEach((task) => newSet.delete(task.id));
      return newSet;
    });
  };

  const handleToggleSelectionMode = (categoryId: string) => {
    if (selectionMode === categoryId) {
      // Exit selection mode
      setSelectionMode(null);
      setSelectedTaskIds(new Set());
    } else {
      // Enter selection mode for this category
      setSelectionMode(categoryId);
      setSelectedTaskIds(new Set());
    }
  };

  const handleBulkDelete = () => {
    // Handle bulk delete
    // console.log("Bulk delete tasks:", Array.from(selectedTaskIds));
    // You can open delete drawer with multiple task IDs
  };

  const handleBulkSchedule = () => {
    // Handle bulk schedule
    // console.log("Bulk schedule tasks:", Array.from(selectedTaskIds));
    // You can open schedule drawer with multiple task IDs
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
    // console.log('[TasksView] Action selected:', action);
    // console.log('[TasksView] Selected task:', selectedTask);

    // Close the action drawer first
    setTaskActionDrawerOpen(false);

    // Use setTimeout to ensure the action drawer closes before opening the next one
    setTimeout(() => {
      // console.log('[TasksView] Timeout fired for action:', action);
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
        // console.log('[TasksView] Opening reschedule drawer');
        setRescheduleDrawerOpen(true);
      } else if (action === "cancel") {
        // console.log('[TasksView] Opening cancel drawer');
        setCancelDrawerOpen(true);
      } else if (action === "complete-appointment") {
        // console.log('[TasksView] Setting completeAppointmentDrawerOpen to TRUE');
        setCompleteAppointmentDrawerOpen(true);
        // console.log('[TasksView] Called setCompleteAppointmentDrawerOpen(true)');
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

  const handleTaskCreated = async () => {
    if (onPatientUpdate) {
      await onPatientUpdate();
    }
    setAddTaskDrawerOpen(false);
  };

  return (
    <>
      <div className="p-3 md:p-6 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm md:text-base font-semibold text-slate-900">
              Tasks & Actions
            </h3>
            <p className="text-xs md:text-sm text-slate-500">
              Create new tasks or manage existing ones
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
        {taskCategories.map((category) => {
          const Icon = category.icon;

          return (
            <div
              key={category.id}
              className={`border-l-4 ${category.borderColor} rounded-md border bg-white shadow-sm overflow-hidden`}
            >
              <Accordion
                type="multiple"
                defaultValue={[category.id]}
                className="w-full"
              >
                <AccordionItem value={category.id} className="border-b-0">
                  <AccordionTrigger className="px-3 md:px-4 py-3 hover:no-underline hover:bg-slate-50">
                    <div className="flex items-center gap-2 md:gap-3 flex-1">
                      <div
                        className={`w-7 h-7 md:w-8 md:h-8 ${category.iconBgColor} rounded flex items-center justify-center flex-shrink-0`}
                      >
                        <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-700" />
                      </div>
                      <div className="text-left min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs md:text-sm text-slate-900 truncate">
                            {category.name}
                          </span>
                          <Badge
                            variant="outline"
                            className="text-xs h-5 px-1.5 flex-shrink-0"
                          >
                            {category.count}
                          </Badge>
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {category.frequency}
                        </div>
                      </div>
                      {category.count > 1 && (
                        <Button
                          size="sm"
                          variant={
                            selectionMode === category.id
                              ? "default"
                              : "outline"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSelectionMode(category.id);
                          }}
                          className={`h-7 px-2 md:px-3 text-xs flex-shrink-0 ${
                            selectionMode === category.id
                              ? "bg-[#13538a] hover:bg-[#0f4470] text-white"
                              : "border-slate-300 hover:border-[#13538a]"
                          }`}
                        >
                          {selectionMode === category.id ? (
                            <>
                              <CheckSquare className="w-3 h-3 sm:mr-1" />
                              <span className="hidden sm:inline">Cancel</span>
                            </>
                          ) : (
                            <>
                              <Square className="w-3 h-3 sm:mr-1" />
                              <span className="hidden sm:inline">Select</span>
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="px-3 md:px-4 pb-3">
                    {/* Bulk Actions Bar */}
                    {selectionMode === category.id && (
                      <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-md flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleSelectAllInCategory(category.id)
                            }
                            className="h-7 px-2 text-xs"
                          >
                            Select All
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleDeselectAllInCategory(category.id)
                            }
                            className="h-7 px-2 text-xs"
                          >
                            Deselect All
                          </Button>
                          <span className="text-xs text-slate-600">
                            {selectedTaskIds.size} selected
                          </span>
                        </div>
                        {selectedTaskIds.size > 0 && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              onClick={handleBulkSchedule}
                              className="h-7 px-2 text-xs bg-[#13538a] hover:bg-[#0f4470]"
                            >
                              Schedule Selected
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleBulkDelete}
                              className="h-7 px-2 text-xs border-red-500 text-red-500 hover:bg-red-50"
                            >
                              Delete Selected
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                    <div className="space-y-2">
                      {category.tasks.map((task) => {
                        const isSelected = selectedTaskIds.has(task.id);
                        const isInSelectionMode = selectionMode === category.id;

                        return (
                          <div
                            key={task.id}
                            onClick={() => {
                              if (isInSelectionMode) {
                                handleToggleTaskSelection(task.id);
                              } else if (editingTaskId !== task.id) {
                                handleTaskClick(task);
                              }
                            }}
                            className={`p-2 md:p-3 bg-slate-50 rounded-md border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-blue-50 border-blue-300 shadow-sm"
                                : "hover:bg-white hover:border-[#13538a] hover:shadow-sm"
                            }`}
                          >
                            {editingTaskId === task.id ? (
                              <div className="mb-1">
                                <input
                                  type="text"
                                  value={editingTaskTitle}
                                  onChange={(e) =>
                                    setEditingTaskTitle(e.target.value)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                  className="w-full text-xs md:text-sm text-slate-900 px-2 py-1 border rounded"
                                  autoFocus
                                />
                                <div className="flex gap-2 mt-2">
                                  <Button
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSaveEdit(task.id);
                                    }}
                                    className="h-6 px-2 text-xs bg-green-600 hover:bg-green-700"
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
                                    className="h-6 px-2 text-xs"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <div className="flex-1 group flex items-center gap-2">
                                  {isInSelectionMode && (
                                    <Checkbox
                                      checked={isSelected}
                                      onCheckedChange={() =>
                                        handleToggleTaskSelection(task.id)
                                      }
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex-shrink-0"
                                    />
                                  )}
                                  <div className="text-xs md:text-sm text-slate-900">
                                    {task.title}
                                  </div>
                                  {!isInSelectionMode && (
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={(e) => handleEditTask(e, task)}
                                      className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200"
                                    >
                                      <Pencil className="w-3 h-3 text-slate-600" />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            )}
                            {!isInSelectionMode && (
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-xs text-slate-500">
                                  {task.status} •{" "}
                                  <button
                                    onClick={(e) =>
                                      handleScheduleClick(e, task)
                                    }
                                    className="text-[#13538a] hover:underline"
                                  >
                                    {task.actionText}
                                  </button>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => {
                                      void handleDelete(e, task);
                                    }}
                                    className="h-7 px-2 text-xs border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="w-3 h-3 mr-1" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          );
        })}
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
        hasAppointment={patient.appointments && patient.appointments.length > 0}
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
