import { CallHistory, CallEntry, TaskDetail } from "./CallHistoryV3";
import type { Patient } from "@/lib/types/patient.types";

interface CallHistoryV3WrapperProps {
  patient: Patient;
}

export function CallHistoryV3Wrapper({ patient }: CallHistoryV3WrapperProps) {
  // Helper function to get task details from selected actions
  const getTaskDetailsFromSelectedActions = (
    callMeta: any
  ): { taskTitle: string; tasks: TaskDetail[] } => {
    // Ensure selected_actions is an array
    const selectedActionIds = Array.isArray(callMeta.selected_actions)
      ? callMeta.selected_actions
      : [];

    if (selectedActionIds.length === 0) {
      // Fallback to task_name if no selected_actions
      return {
        taskTitle: callMeta.task_name || "Unknown Task",
        tasks: [],
      };
    }

    // Find matching tasks from patient.task_actions and collect their details
    const allTasks: TaskDetail[] = selectedActionIds
      .map((actionId: string) => {
        const task = patient.task_actions?.find(
          (t) => t.action_id === actionId
        );
        if (task && task.title && task.action_type) {
          return {
            title: task.title,
            actionType: task.action_type,
          };
        }
        return null;
      })
      .filter((task): task is TaskDetail => task !== null);

    if (allTasks.length === 0) {
      return {
        taskTitle: callMeta.task_name || "Unknown Task",
        tasks: [],
      };
    }

    // Group tasks by action type and count them
    const tasksByType = new Map<string, TaskDetail[]>();
    allTasks.forEach((task) => {
      const existing = tasksByType.get(task.actionType) || [];
      existing.push(task);
      tasksByType.set(task.actionType, existing);
    });

    // Create representative tasks with unique action types for display
    const tasks: TaskDetail[] = Array.from(tasksByType.entries()).map(
      ([actionType, tasksInType]) =>
        ({
          title: tasksInType.map((t) => t.title).join(", "),
          actionType: actionType,
          count: tasksInType.length,
        } as TaskDetail)
    );

    // Create a summary title
    const taskTitle = tasks
      .map((t) => {
        const formattedType = t.actionType
          .split("_")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        return t.count && t.count > 1
          ? `${formattedType} (${t.count})`
          : formattedType;
      })
      .join(", ");

    return {
      taskTitle,
      tasks,
    };
  };

  // Format call reason from snake_case to Title Case
  function formatCallReason(reason: string): string {
    return reason
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }

  // Format timestamp
  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Transform patient call_history data to CallEntry format
  const callEntries: CallEntry[] = (patient.call_history || [])
    .map((call: any) => {
      const callMeta = call.call_meta || call.meta_data || {};
      const taskDetails = getTaskDetailsFromSelectedActions(callMeta);

      let reason = formatCallReason(call.call_reason || "");
      let remarks = call.remarks || "No remarks provided";
      let rescheduledDate = undefined;

      // Check for the specific reschedule pattern
      // Pattern: Rescheduled appointment to {date}. Reason: {reason}. Remarks: {remarks}
      // We use [\s\S] to match any character including newlines, and non-greedy matching
      const rescheduleMatch = remarks.match(
        /Rescheduled appointment to ([\s\S]+?)\. Reason: ([\s\S]+?)\. Remarks: ([\s\S]*)/
      );
      if (rescheduleMatch) {
        const dateStr = rescheduleMatch[1];
        // const internalReason = rescheduleMatch[2];
        const realRemarks = rescheduleMatch[3];

        rescheduledDate = formatTimestamp(dateStr);
        reason = "Reschedule Booking";
        remarks = realRemarks;
      }

      return {
        id: call.id || call.call_id || "",
        tasks: taskDetails.tasks,
        taskTitle: taskDetails.taskTitle,
        contactName: call.updated_by?.name || "Unknown Coordinator",
        timestamp: call.created_at
          ? formatTimestamp(call.created_at)
          : new Date().toLocaleDateString(),
        status: (call.call_status?.toLowerCase() === "connected"
          ? "connected"
          : "not-connected") as "connected" | "not-connected",
        reason: reason,
        subReason:
          call.sub_reason || call.call_sub_reason
            ? formatCallReason(call.sub_reason || call.call_sub_reason)
            : undefined,
        remarks: remarks,
        followUpDate: call.follow_up_date
          ? formatTimestamp(call.follow_up_date)
          : undefined,
        rescheduledDate: rescheduledDate,
      };
    })
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

  return <CallHistory callData={callEntries} />;
}
