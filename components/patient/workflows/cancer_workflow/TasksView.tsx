"use client"

import { useState, useMemo } from "react";
import { Zap, Syringe, Stethoscope, ClipboardList, Trash2, Pencil, type LucideIcon } from "lucide-react";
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
import type { Patient, TaskAction } from "@/lib/types/patient.types";

interface TasksViewProps {
  patient: Patient;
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
  icon: LucideIcon;
  iconBgColor: string;
  borderColor: string;
  tasks: Task[];
}

/**
 * Map action_type to cancer workflow task categories
 */
function mapActionTypeToCategory(actionType: string): {
  categoryId: string;
  categoryName: string;
  icon: LucideIcon;
  iconBgColor: string;
  borderColor: string;
} {
  const type = actionType.toLowerCase();

  // Radiation
  if (type.includes("radiation") || type.includes("rt") || type.includes("vmat")) {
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

export function TasksView({ patient }: TasksViewProps) {
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [declinedDrawerOpen, setDeclinedDrawerOpen] = useState(false);
  const [negativeFeedbackDrawerOpen, setNegativeFeedbackDrawerOpen] = useState(false);
  const [followUpDrawerOpen, setFollowUpDrawerOpen] = useState(false);
  const [deleteDrawerOpen, setDeleteDrawerOpen] = useState(false);
  const [taskActionDrawerOpen, setTaskActionDrawerOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<{ title: string; id?: string; actionId?: string } | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");

  // Transform patient task_actions into 4 cancer workflow categories
  const taskCategories = useMemo((): TaskCategory[] => {
    const categories = new Map<string, TaskCategory>();

    // Initialize the 4 main categories
    const mainCategories: Array<Omit<TaskCategory, "count" | "tasks">> = [
      {
        id: "radiation",
        name: "Radiation",
        icon: Zap,
        iconBgColor: "bg-purple-100",
        borderColor: "border-l-purple-500",
        frequency: "Daily",
      },
      {
        id: "chemotherapy",
        name: "Chemotherapy",
        icon: Syringe,
        iconBgColor: "bg-blue-100",
        borderColor: "border-l-blue-500",
        frequency: "Cyclic",
      },
      {
        id: "doctor-review",
        name: "Doctor Review",
        icon: Stethoscope,
        iconBgColor: "bg-blue-100",
        borderColor: "border-l-blue-500",
        frequency: "Weekly",
      },
      {
        id: "investigation",
        name: "Investigations",
        icon: ClipboardList,
        iconBgColor: "bg-cyan-100",
        borderColor: "border-l-cyan-500",
        frequency: "As needed",
      },
    ];

    mainCategories.forEach((cat) => {
      categories.set(cat.id, {
        ...cat,
        count: 0,
        tasks: [],
      });
    });

    // Map tasks from patient.task_actions to categories
    patient.task_actions?.forEach((action: TaskAction) => {
      const categoryMapping = mapActionTypeToCategory(action.action_type);
      const category = categories.get(categoryMapping.categoryId);

      if (category) {
        category.count++;
        category.tasks.push({
          id: action.action_id,
          title: action.title || action.description || "Untitled Task",
          status: action.status || "pending",
          actionText: "Click to schedule",
          description: action.description || "",
          urgency: action.urgency || "medium",
          evidence: action.evidence || "",
        });
      }
    });

    // Return only categories that have tasks
    return Array.from(categories.values()).filter((cat) => cat.count > 0);
  }, [patient.task_actions]);

  const handleTaskClick = (task: Task) => {
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id });
    setTaskActionDrawerOpen(true);
  };

  const handleScheduleClick = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id });
    setScheduleDrawerOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id });
    setDeleteDrawerOpen(true);
  };

  const handleDeleteConfirm = async (remarks: string) => {
    console.log("Delete task:", selectedTask?.title, "with remarks:", remarks);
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
    try {
      const { updateVisitAction } = await import("@/lib/services/patient.service");
      await updateVisitAction(taskId, {
        title: editingTaskTitle,
      });

      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleActionSelect = (action: 'schedule' | 'bill' | 'declined' | 'negative-feedback' | 'follow-up') => {
    setTaskActionDrawerOpen(false);
    if (action === 'schedule') {
      setScheduleDrawerOpen(true);
    } else if (action === 'bill') {
      setBillDrawerOpen(true);
    } else if (action === 'declined') {
      setDeclinedDrawerOpen(true);
    } else if (action === 'negative-feedback') {
      setNegativeFeedbackDrawerOpen(true);
    } else if (action === 'follow-up') {
      setFollowUpDrawerOpen(true);
    }
  };

  const handleBackToActionSelect = () => {
    // Close all action drawers
    setScheduleDrawerOpen(false);
    setBillDrawerOpen(false);
    setDeclinedDrawerOpen(false);
    setNegativeFeedbackDrawerOpen(false);
    setFollowUpDrawerOpen(false);
    // Reopen action selection drawer
    setTaskActionDrawerOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === "completed") {
      return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">Completed</Badge>;
    }
    if (statusLower === "pending") {
      return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 text-xs">Pending</Badge>;
    }
    if (statusLower === "scheduled") {
      return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">Scheduled</Badge>;
    }
    return <Badge variant="outline" className="text-xs">{status}</Badge>;
  };

  const getUrgencyColor = (urgency: string) => {
    const urgencyLower = urgency.toLowerCase();
    if (urgencyLower === "high") return "text-red-600";
    if (urgencyLower === "medium") return "text-orange-600";
    return "text-slate-600";
  };

  return (
    <>
      <div className="p-3 md:p-6 space-y-3">
        {taskCategories.length === 0 ? (
          <div className="flex items-center justify-center h-96 text-slate-500">
            No tasks available for this patient
          </div>
        ) : (
          taskCategories.map((category) => {
            const Icon = category.icon;

            return (
              <div
                key={category.id}
                className={`border-l-4 ${category.borderColor} rounded-md border bg-white shadow-sm overflow-hidden`}
              >
                <Accordion type="multiple" defaultValue={[category.id]} className="w-full">
                  <AccordionItem value={category.id} className="border-b-0">
                    <AccordionTrigger className="px-3 md:px-4 py-3 hover:no-underline hover:bg-slate-50">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className={`w-7 h-7 md:w-8 md:h-8 ${category.iconBgColor} rounded flex items-center justify-center flex-shrink-0`}>
                          <Icon className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-700" />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs md:text-sm text-slate-900 truncate">{category.name}</span>
                            <Badge variant="outline" className="text-xs h-5 px-1.5 flex-shrink-0">
                              {category.count}
                            </Badge>
                          </div>
                          <div className="text-xs text-slate-500 truncate">{category.frequency}</div>
                        </div>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent className="px-3 md:px-4 pb-3">
                      <div className="space-y-2">
                        {category.tasks.map((task) => {
                          return (
                            <div
                              key={task.id}
                              onClick={() => editingTaskId !== task.id && handleTaskClick(task)}
                              className="p-2 md:p-3 bg-slate-50 rounded-md border hover:bg-white hover:border-[#13538a] hover:shadow-sm transition-all cursor-pointer"
                            >
                              {editingTaskId === task.id ? (
                                <div className="mb-2">
                                  <input
                                    type="text"
                                    value={editingTaskTitle}
                                    onChange={(e) => setEditingTaskTitle(e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full text-xs md:text-sm text-slate-900 px-2 py-1 border rounded mb-2"
                                    autoFocus
                                  />
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleSaveEdit(task.id);
                                      }}
                                      className="h-6 px-2 text-xs bg-[#13538a] hover:bg-[#0f4470]"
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
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div className="flex-1 min-w-0 group">
                                    <div className="flex items-center gap-1">
                                      <div className="text-xs md:text-sm text-slate-900 mb-1 font-medium">{task.title}</div>
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={(e) => handleEditTask(e, task)}
                                        className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200 mb-1"
                                      >
                                        <Pencil className="w-3 h-3 text-slate-600" />
                                      </Button>
                                    </div>
                                    {task.description && task.description !== task.title && (
                                      <div className="text-xs text-slate-600 mb-1">{task.description}</div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {getStatusBadge(task.status)}
                                  </div>
                                </div>
                              )}
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-xs text-slate-500 flex items-center gap-2">
                                  <span className={getUrgencyColor(task.urgency)}>
                                    {task.urgency.charAt(0).toUpperCase() + task.urgency.slice(1)} Priority
                                  </span>
                                  •
                                  <button
                                    onClick={(e) => handleScheduleClick(e, task)}
                                    className="text-[#13538a] hover:underline"
                                  >
                                    {task.actionText}
                                  </button>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={(e) => handleDelete(e, task)}
                                    className="h-7 px-2 text-xs border-red-500 text-red-500 hover:bg-red-50 hover:text-red-600"
                                  >
                                    <Trash2 className="w-3 h-3 mr-1" />
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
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
      />

      {/* Declined Drawer */}
      <DeclinedDrawer
        open={declinedDrawerOpen}
        onClose={() => setDeclinedDrawerOpen(false)}
        taskTitle={selectedTask?.title || ""}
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
    </>
  );
}
