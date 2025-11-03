"use client"

import { useState, useMemo } from "react";
import { Zap, Syringe, Stethoscope, ClipboardList, Trash2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ScheduleDrawer } from "./ScheduleDrawer";
import { BillDrawer } from "./BillDrawer";
import { DeclinedDrawer } from "./DeclinedDrawer";
import { NegativeFeedbackDrawer } from "./NegativeFeedbackDrawer";
import { TaskActionDrawer } from "./TaskActionDrawer";
import { FollowUpDrawer } from "./FollowUpDrawer";
import { DeleteDrawer } from "./DeleteDrawer";
import type { Patient } from "@/lib/types/patient.types";

interface TasksViewProps {
  patient: Patient;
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
  icon: React.ComponentType<{ className?: string }>;
  iconBgColor: string;
  borderColor: string;
  tasks: Task[];
}

export function TasksView({ patient }: TasksViewProps) {
  const [scheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const [billDrawerOpen, setBillDrawerOpen] = useState(false);
  const [declinedDrawerOpen, setDeclinedDrawerOpen] = useState(false);
  const [negativeFeedbackDrawerOpen, setNegativeFeedbackDrawerOpen] = useState(false);
  const [followUpDrawerOpen, setFollowUpDrawerOpen] = useState(false);
  const [deleteDrawerOpen, setDeleteDrawerOpen] = useState(false);
  const [taskActionDrawerOpen, setTaskActionDrawerOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<{ title: string; id?: number; actionId?: string } | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");

  // Transform patient task_actions to taskCategories format
  const taskCategories = useMemo((): TaskCategory[] => {
    // Group tasks by action_type or workflow_type
    const categories = new Map<string, TaskCategory>();

    patient.task_actions?.forEach((action) => {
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
        } else if (categoryKey.toLowerCase().includes("doctor") || categoryKey.toLowerCase().includes("review")) {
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
      category.tasks.push({
        id: parseInt(action.action_id) || 0,
        title: action.title || action.description || "Untitled Task",
        status: action.status || "",
        actionText: action.action_text || "",
      });
    });

    return Array.from(categories.values());
  }, [patient.task_actions]);

  const handleTaskClick = (task: Task) => {
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id.toString() });
    setTaskActionDrawerOpen(true);
  };

  const handleScheduleClick = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id.toString() });
    setScheduleDrawerOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    setSelectedTask({ title: task.title, id: task.id, actionId: task.id.toString() });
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

  const handleSaveEdit = async (taskId: number) => {
    try {
      const { updateVisitAction } = await import("@/lib/services/patient.service");
      await updateVisitAction(taskId.toString(), {
        title: editingTaskTitle,
      });

      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleActionSelect = (action: 'schedule' | 'bill' | 'declined' | 'negative-feedback' | 'follow-up') => {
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

  return (
    <>
      <div className="p-3 md:p-6 space-y-3">
        {taskCategories.map((category) => {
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
                              <div className="mb-1">
                                <input
                                  type="text"
                                  value={editingTaskTitle}
                                  onChange={(e) => setEditingTaskTitle(e.target.value)}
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
                                <div className="flex-1 group flex items-center gap-1">
                                  <div className="text-xs md:text-sm text-slate-900">{task.title}</div>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={(e) => handleEditTask(e, task)}
                                    className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200"
                                  >
                                    <Pencil className="w-3 h-3 text-slate-600" />
                                  </Button>
                                </div>
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-xs text-slate-500">
                                {task.status} •{" "}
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
        })}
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
