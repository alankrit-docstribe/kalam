"use client";

import { useMemo, useState } from "react";
import {
  Bed,
  Activity,
  FlaskConical,
  Pill,
  CalendarCheck,
  UserPlus,
  Baby,
  ClipboardList,
  ChevronUp,
  ChevronDown,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import type { Patient } from "@/lib/types/patient.types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

// Simple DatePicker component using native input
const DatePicker = ({ value, onChange, placeholder }: { value: string; onChange: (val: string) => void; placeholder?: string }) => (
  <div className="relative">
    <input
      type="datetime-local"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm text-gray-900 bg-white"
      placeholder={placeholder}
    />
  </div>
);

interface SharedTasksViewProps {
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
  followUpDate?: Date;
  actionType: string;
}

interface TaskCategory {
  id: string;
  name: string;
  count: number;
  icon: any;
  iconBgColor: string;
  textColor: string;
  borderColor: string;
  tasks: Task[];
}

function mapActionTypeToCategory(actionType: string) {
  const type = actionType.toLowerCase();

  if (type.includes("ip_admission") || type.includes("ip admission") || type.includes("admission")) {
    return {
      categoryId: "ip-admission",
      categoryName: "IP Admission",
      icon: Bed,
      iconBgColor: "bg-red-50",
      textColor: "text-red-600",
      borderColor: "bg-red-500",
    };
  }
  if (type.includes("radiology") || type.includes("radiology_test") || type.includes("imaging") || type.includes("scan")) {
    return {
      categoryId: "radiology",
      categoryName: "Radiology",
      icon: Activity,
      iconBgColor: "bg-purple-50",
      textColor: "text-purple-600",
      borderColor: "bg-purple-500",
    };
  }
  if (type.includes("lab") || type.includes("lab_test") || type.includes("laboratory") || type.includes("test")) {
    return {
      categoryId: "lab-test",
      categoryName: "Lab Test",
      icon: FlaskConical,
      iconBgColor: "bg-blue-50",
      textColor: "text-blue-600",
      borderColor: "bg-blue-500",
    };
  }
  if (type.includes("medication") || type.includes("medicine") || type.includes("drug") || type.includes("prescription")) {
    return {
      categoryId: "medication",
      categoryName: "Medication",
      icon: Pill,
      iconBgColor: "bg-green-50",
      textColor: "text-green-600",
      borderColor: "bg-green-500",
    };
  }
  if (type.includes("follow") || type.includes("followup") || type.includes("follow_up") || type.includes("review") || type.includes("consultation")) {
    return {
      categoryId: "follow-up",
      categoryName: "Follow Up",
      icon: CalendarCheck,
      iconBgColor: "bg-blue-50",
      textColor: "text-blue-600",
      borderColor: "bg-blue-500",
    };
  }
  if (type.includes("referral") || type.includes("refer")) {
    return {
      categoryId: "referral",
      categoryName: "Referral",
      icon: UserPlus,
      iconBgColor: "bg-orange-50",
      textColor: "text-orange-600",
      borderColor: "bg-orange-500",
    };
  }
  if (type.includes("obstetrics") || type.includes("obstetric") || type.includes("pregnancy") || type.includes("antenatal") || type.includes("prenatal")) {
    return {
      categoryId: "obstetrics",
      categoryName: "Obstetrics",
      icon: Baby,
      iconBgColor: "bg-pink-50",
      textColor: "text-pink-600",
      borderColor: "bg-pink-500",
    };
  }

  return {
    categoryId: "other",
    categoryName: "Other Tasks",
    icon: ClipboardList,
    iconBgColor: "bg-gray-50",
    textColor: "text-gray-600",
    borderColor: "bg-gray-500",
  };
}

export function SharedTasksView({ patient, onPatientUpdate }: SharedTasksViewProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [checkedTasks, setCheckedTasks] = useState<Set<string>>(new Set());
  const [updateStatusModalOpen, setUpdateStatusModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [appointmentDate, setAppointmentDate] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [followupDate, setFollowupDate] = useState("");

  const taskCategories = useMemo(() => {
    const categories: Record<string, TaskCategory> = {};
    
    // Process pending tasks
    const tasks = patient.pending_tasks || patient.task_actions || [];
    tasks.forEach((task: any) => {
      const actionType = task.action_type || "other";
      const { categoryId, categoryName, icon, iconBgColor, textColor, borderColor } = mapActionTypeToCategory(actionType);
      
      if (!categories[categoryId]) {
        categories[categoryId] = {
          id: categoryId,
          name: categoryName,
          count: 0,
          icon,
          iconBgColor,
          textColor,
          borderColor,
          tasks: [],
        };
      }
      
      categories[categoryId].count++;
      categories[categoryId].tasks.push({
        id: task.task_id || task.action_id,
        title: task.action_text || task.title || "Untitled Task",
        status: task.status,
        workflow_status: task.workflow_status || "Pending",
        actionText: task.action_text || task.title,
        description: task.reason || task.description,
        urgency: task.urgency,
        evidence: task.evidence,
        createdAt: task.created_at ? new Date(task.created_at) : undefined,
        followUpDate: task.follow_up_date ? new Date(task.follow_up_date) : undefined,
        actionType: actionType,
      });
    });

    return Object.values(categories);
  }, [patient.pending_tasks, patient.task_actions]);

  // Initialize expanded categories
  useMemo(() => {
    const initialExpanded = new Set<string>();
    taskCategories.forEach(cat => initialExpanded.add(cat.id));
    setExpandedCategories(initialExpanded);
  }, [taskCategories.length]);

  const toggleCategory = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const toggleTaskCheck = (taskId: string) => {
    const newChecked = new Set(checkedTasks);
    if (newChecked.has(taskId)) {
      newChecked.delete(taskId);
    } else {
      newChecked.add(taskId);
    }
    setCheckedTasks(newChecked);
  };

  const toggleAllInCategory = (category: TaskCategory, isChecked: boolean) => {
    const newChecked = new Set(checkedTasks);
    category.tasks.forEach(task => {
      if (isChecked) {
        newChecked.add(task.id);
      } else {
        newChecked.delete(task.id);
      }
    });
    setCheckedTasks(newChecked);
  };

  const statusColors: Record<string, string> = {
    pending: "bg-blue-100 border-blue-300 text-blue-700",
    "in_progress": "bg-blue-100 border-blue-300 text-blue-700",
    completed: "bg-green-100 border-green-600 text-green-600",
    scheduled: "bg-purple-100 border-purple-300 text-purple-700",
  };

  return (
    <div className="bg-white mx-1.5 py-2">
      <div className="space-y-2">
        {taskCategories.map((category) => (
          <div
            key={category.id}
            className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
          >
            {/* Parent Task Type Header - Collapsible */}
            <button
              onClick={() => toggleCategory(category.id)}
              className="w-full flex items-center justify-between px-4 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-sm font-semibold py-1 px-3",
                    category.iconBgColor,
                    category.textColor,
                    category.borderColor.replace('bg-', 'border-')
                  )}
                >
                  {category.name} ({category.count} {category.count === 1 ? "Task" : "Tasks"})
                </Badge>
              </div>
              <div className="w-7 h-7 rounded-full bg-[#1e3a5f] flex items-center justify-center shrink-0">
                {expandedCategories.has(category.id) ? (
                  <ChevronUp className="w-4 h-4 text-white" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-white" />
                )}
              </div>
            </button>

            {/* Task Table */}
            {expandedCategories.has(category.id) && (
              <div className="border-t border-gray-200 bg-gray-50">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100 border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 w-[10%]">
                          <input
                            type="checkbox"
                            className="w-5 h-5 rounded border-gray-300 bg-white cursor-pointer accent-[#1e3a5f]"
                            checked={category.tasks.every(task => checkedTasks.has(task.id))}
                            onChange={(e) => toggleAllInCategory(category, e.target.checked)}
                          />
                        </th>
                        <th className="text-left py-3 px-3 text-sm font-semibold text-gray-700 w-[40%]">Name</th>
                        <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700 w-[25%]">Followup</th>
                        <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700 w-[25%]">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {category.tasks.map((task, index) => (
                        <tr
                          key={task.id}
                          onClick={() => toggleTaskCheck(task.id)}
                          className={cn(
                            "border-b border-gray-200 hover:bg-blue-50 transition-colors cursor-pointer relative border-l-4 border-l-[#1e3a5f]",
                            checkedTasks.has(task.id) && "bg-blue-100/40",
                            index === category.tasks.length - 1 && "border-b-0",
                            !checkedTasks.has(task.id) && index % 2 === 0 && "bg-gray-50/40"
                          )}
                        >
                          <td className="py-4 px-4 w-[10%]" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              className="w-5 h-5 rounded border-gray-300 bg-white cursor-pointer accent-[#1e3a5f]"
                              checked={checkedTasks.has(task.id)}
                              onChange={() => toggleTaskCheck(task.id)}
                            />
                          </td>
                          <td className="py-4 px-3 text-sm text-gray-900 font-medium w-[40%]">
                            {task.title}
                          </td>
                          <td className="py-4 px-2 text-sm text-gray-900 w-[25%]">
                            {task.followUpDate ? format(task.followUpDate, "MMM d, yy") : "N/A"}
                          </td>
                          <td className="py-4 px-2 w-[25%]">
                            <Badge
                              variant="outline"
                              className={cn(
                                statusColors[task.status.toLowerCase()] || statusColors["pending"],
                                "font-medium text-xs"
                              )}
                            >
                              {task.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Update Status Button */}
                <div className="p-3 border-t border-gray-200 bg-white">
                  <Button
                    size="sm"
                    className={cn(
                      "w-full py-2 h-auto transition-all",
                      category.tasks.some(task => checkedTasks.has(task.id))
                        ? "bg-[#1e3a5f] hover:bg-[#152d47] text-white"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    )}
                    disabled={!category.tasks.some(task => checkedTasks.has(task.id))}
                    onClick={() => setUpdateStatusModalOpen(true)}
                  >
                    Update Status
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Update Status Modal */}
      <Sheet open={updateStatusModalOpen} onOpenChange={setUpdateStatusModalOpen}>
        <SheetContent side="bottom" className="h-[95vh] p-0">
          <SheetHeader className="px-[24px] py-[7px] bg-[#1e3a5f] border-b border-gray-200 mx-[0px] my-[-6px]">
            <SheetTitle className="text-white font-semibold">Select Action</SheetTitle>
            <SheetDescription className="sr-only">
              Choose an action to update the task status
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col h-full">
            {/* Top section: 4 Action Boxes */}
            <div
              className={cn(
                "flex flex-col justify-center bg-white px-[22px] transition-all duration-500 ease-in-out",
                !selectedAction ? "flex-1 items-center" : "py-[29px]"
              )}
            >
              {!selectedAction && (
                <h2 className="text-center text-gray-700 font-semibold mb-[43px] text-base mt-[0px] mr-[0px] ml-[0px] mb-[58px]">
                  Select Action to Proceed
                </h2>
              )}
              <div className="grid grid-cols-2 gap-4 w-[90%] px-[8px] py-[11px] mx-[10px] my-[-32px]">
                {/* Schedule Appointment */}
                <button
                  onClick={() => setSelectedAction("schedule")}
                  className={cn(
                    "flex flex-col items-center justify-center p-[13.2px] rounded-lg border-2 transition-all h-[110px]",
                    selectedAction === "schedule"
                      ? "border-[#1e3a5f] bg-blue-50"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  )}
                >
                  <div className="w-[35.2px] h-[35.2px] p-1.5 rounded-full bg-blue-100 flex items-center justify-center mb-[6.6px]">
                    <Calendar className="w-[17.6px] h-[17.6px] text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-center mb-[2.2px] text-[15.4px] leading-tight">
                    Schedule Appointment
                  </h3>
                  <p className="text-[11px] text-gray-600 text-center leading-tight">
                    Set date and time for this task
                  </p>
                </button>

                {/* Complete Appointment */}
                <button
                  onClick={() => setSelectedAction("complete")}
                  className={cn(
                    "flex flex-col items-center justify-center p-[13.2px] rounded-lg border-2 transition-all h-[110px]",
                    selectedAction === "complete"
                      ? "border-[#1e3a5f] bg-green-50"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  )}
                >
                  <div className="w-[35.2px] h-[35.2px] p-1.5 rounded-full bg-green-100 flex items-center justify-center mb-[6.6px]">
                    <CheckCircle2 className="w-[17.6px] h-[17.6px] text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-center mb-[2.2px] text-[15.4px] leading-tight">
                    Complete Appointment
                  </h3>
                  <p className="text-[11px] text-gray-600 text-center leading-tight">
                    Mark appointment as visited
                  </p>
                </button>

                {/* Follow Up */}
                <button
                  onClick={() => setSelectedAction("followup")}
                  className={cn(
                    "flex flex-col items-center justify-center p-[13.2px] rounded-lg border-2 transition-all h-[110px]",
                    selectedAction === "followup"
                      ? "border-[#1e3a5f] bg-purple-50"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  )}
                >
                  <div className="w-[35.2px] h-[35.2px] rounded-full bg-purple-100 flex items-center justify-center mb-[6.6px]">
                    <Calendar className="w-[17.6px] h-[17.6px] text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-center mb-[2.2px] text-[15.4px] leading-tight">
                    Follow Up
                  </h3>
                  <p className="text-[11px] text-gray-600 text-center leading-tight">
                    Schedule follow-up for this patient
                  </p>
                </button>
              </div>
            </div>

            {/* Bottom section: Form or Placeholder */}
            <div
              className={cn(
                "bg-gray-50 overflow-y-auto px-[3px] pb-20 transition-all duration-500 ease-in-out",
                selectedAction ? "flex-1 py-[16px]" : "h-0 opacity-0"
              )}
            >
              {selectedAction === "schedule" ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6 max-w-2xl mx-auto">
                  <h3 className="font-semibold text-gray-900 mb-4">Schedule Appointment Form</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date and Time <span className="text-red-500">*</span>
                      </label>
                      <DatePicker
                        placeholder="Select date and time"
                        value={appointmentDate}
                        onChange={setAppointmentDate}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                      <textarea
                        placeholder="Add any notes about the appointment... (optional)"
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm text-gray-900 resize-none"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => setUpdateStatusModalOpen(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button className="flex-1 bg-[#1e3a5f] hover:bg-[#152d47] text-white">
                        Book Appointment
                      </Button>
                    </div>
                  </div>
                </div>
              ) : selectedAction === "complete" ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6 max-w-2xl mx-auto">
                  <h3 className="font-semibold text-gray-900 mb-4">Complete Appointment</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Visit Date & Time <span className="text-red-500">*</span>
                      </label>
                      <DatePicker
                        placeholder="Select visit date and time"
                        value={visitDate}
                        onChange={setVisitDate}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                      <textarea
                        placeholder="Add any notes about the visit... (optional)"
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm text-gray-900 resize-none"
                      />
                    </div>
                    <div className="flex gap-3 pt-[81px] pr-[0px] pb-[0px] pl-[0px] mx-[0px] my-[-17px]">
                      <Button
                        onClick={() => setUpdateStatusModalOpen(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button className="flex-1 bg-teal-500 hover:bg-teal-600 text-white">
                        Mark as Visited
                      </Button>
                    </div>
                  </div>
                </div>
              ) : selectedAction === "followup" ? (
                <div className="bg-white rounded-lg border border-gray-200 p-6 max-w-2xl mx-auto">
                  <h3 className="font-semibold text-gray-900 mb-4">Follow Up</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Call Reason <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <select className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm text-gray-900 bg-white appearance-none cursor-pointer">
                          <option value="">Select call reason</option>
                          <optgroup label="Follow Up" className="bg-emerald-500 text-white">
                            <option value="couldnt-reach">Couldn&apos;t Reach</option>
                            <option value="not-interested">Not Interested</option>
                            <option value="insurance-loan">Insurance / Loan pending</option>
                            <option value="waiting-doctor">Waiting for doctor / reports</option>
                            <option value="second-opinion">Wants second opinion</option>
                            <option value="cost-help">Cost Help</option>
                          </optgroup>
                        </select>
                        <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Follow-up Date & Time <span className="text-red-500">*</span>
                      </label>
                      <DatePicker
                        placeholder="Pick date and time"
                        value={followupDate}
                        onChange={setFollowupDate}
                      />
                    </div>
                    <div className="pt-[16px] pr-[0px] pb-[1px] pl-[0px] mx-[0px] my-[55px]">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Remarks <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        placeholder="Enter any additional remarks or notes..."
                        rows={4}
                        className="w-full p-3 border border-gray-300 rounded-md outline-none text-sm text-gray-900 resize-none"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => setUpdateStatusModalOpen(false)}
                        variant="outline"
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button className="flex-1 bg-[#5b9bd5] hover:bg-[#4a8ac4] text-white">
                        Save Follow-up
                      </Button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
