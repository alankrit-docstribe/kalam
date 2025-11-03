"use client";

import { useMemo } from "react";
import { useAuth } from "@/lib/context/auth-context";
import type { Workflow } from "@/lib/types/auth.types";

export type WorkflowTab = {
  code: string;
  name: string;
  label: string; // Short label for tab button (OPD, IPD, Cancer)
};

/**
 * Hook to extract available workflow tabs from the user session.
 * Maps workflow_code to tab configuration for the task management page.
 */
export function useAvailableWorkflows() {
  const { user } = useAuth();

  const availableWorkflows = useMemo(() => {
    const workflows = user?.workflows || [];
    const tabs: WorkflowTab[] = [];

    // Map workflow codes to tab configurations
    workflows.forEach((workflow: Workflow) => {
      const code = workflow.workflow_code?.toUpperCase();

      if (!code) return;

      // Only include patient-facing workflows (not upload workflows)
      if (workflow.workflow_entity_type !== "PATIENT") return;

      if (code === "OPD") {
        tabs.push({
          code: "OPD",
          name: workflow.workflow_name || "Out Patient Department",
          label: "OPD",
        });
      } else if (code === "IPD") {
        tabs.push({
          code: "IPD",
          name: workflow.workflow_name || "In-Patient Department",
          label: "IPD",
        });
      } else if (code === "CANCER_WORKFLOW") {
        tabs.push({
          code: "CANCER",
          name: workflow.workflow_name || "Cancer Workflow",
          label: "Cancer",
        });
      }
    });

    // Default to OPD if no workflows available (fallback)
    if (tabs.length === 0) {
      tabs.push({
        code: "OPD",
        name: "Out Patient Department",
        label: "OPD",
      });
    }

    return tabs;
  }, [user?.workflows]);

  return availableWorkflows;
}
