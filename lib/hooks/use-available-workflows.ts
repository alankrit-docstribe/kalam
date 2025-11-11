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
    const workflowMap: Record<string, WorkflowTab> = {};

    // Map workflow codes to tab configurations
    workflows.forEach((workflow: Workflow) => {
      const code = workflow.workflow_code?.toUpperCase();

      if (!code) return;

      // Only include patient-facing workflows (not upload workflows)
      if (workflow.workflow_entity_type !== "PATIENT") return;

      if (code === "OPD") {
        workflowMap["OPD"] = {
          code: "OPD",
          name: workflow.workflow_name || "Out Patient Department",
          label: "OPD",
        };
      } else if (code === "IPD") {
        workflowMap["IPD"] = {
          code: "IPD",
          name: workflow.workflow_name || "In-Patient Department",
          label: "IPD",
        };
      } else if (code === "CANCER_WORKFLOW") {
        workflowMap["CANCER"] = {
          code: "CANCER",
          name: workflow.workflow_name || "Cancer Workflow",
          label: "Cancer",
        };
      } else if (code === "GYNAE_WORKFLOW") {
        workflowMap["GYNAE"] = {
          code: "GYNAE",
          name: workflow.workflow_name || "Gynae Workflow",
          label: "Gynae",
        };
      }
    });

    // Return workflows in priority order: IPD > OPD > Cancer > Gynae
    const tabs: WorkflowTab[] = [];
    if (workflowMap["IPD"]) tabs.push(workflowMap["IPD"]);
    if (workflowMap["OPD"]) tabs.push(workflowMap["OPD"]);
    if (workflowMap["CANCER"]) tabs.push(workflowMap["CANCER"]);
    if (workflowMap["GYNAE"]) tabs.push(workflowMap["GYNAE"]);

    // Default to IPD if no workflows available (fallback)
    if (tabs.length === 0) {
      tabs.push({
        code: "IPD",
        name: "In-Patient Department",
        label: "IPD",
      });
    }

    return tabs;
  }, [user?.workflows]);

  return availableWorkflows;
}
