"use client";

import { useState, useEffect } from "react";
import { workflowCache } from "@/lib/utils/workflow-cache";
import type { Workflow, StatusConfig, BucketConfig } from "@/lib/types/auth.types";

export function useWorkflows() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const cached = workflowCache.getWorkflows();
    if (cached) {
      setWorkflows(cached);
    }
    setIsLoading(false);
  }, []);

  /**
   * Get a specific workflow by name
   */
  const getWorkflow = (workflowName: string): Workflow | undefined => {
    return workflows.find((w) => w.workflow_name === workflowName);
  };

  /**
   * Get workflows by category
   */
  const getWorkflowsByCategory = (category: string): Workflow[] => {
    return workflows.filter((w) => w.category === category);
  };

  /**
   * Get status configuration for a workflow
   */
  const getStatusConfig = (workflowName: string): StatusConfig[] => {
    const workflow = getWorkflow(workflowName);
    return workflow?.status_config || [];
  };

  /**
   * Get bucket configuration for a workflow
   */
  const getBucketConfig = (workflowName: string): BucketConfig[] => {
    const workflow = getWorkflow(workflowName);
    return workflow?.bucket_config || [];
  };

  /**
   * Get allowed transitions for a status
   */
  const getAllowedTransitions = (
    workflowName: string,
    statusKey: string
  ): string[] => {
    const workflow = getWorkflow(workflowName);
    const status = workflow?.status_config?.find((s) => s.key === statusKey);
    return status?.allowed_transitions || [];
  };

  /**
   * Check if a status transition is allowed
   */
  const canTransition = (
    workflowName: string,
    fromStatus: string,
    toStatus: string
  ): boolean => {
    const allowed = getAllowedTransitions(workflowName, fromStatus);
    return allowed.includes(toStatus);
  };

  /**
   * Get sub-statuses for a status
   */
  const getSubStatuses = (workflowName: string, statusKey: string) => {
    const workflow = getWorkflow(workflowName);
    const status = workflow?.status_config?.find((s) => s.key === statusKey);
    return status?.sub_statuses || [];
  };

  return {
    workflows,
    isLoading,
    getWorkflow,
    getWorkflowsByCategory,
    getStatusConfig,
    getBucketConfig,
    getAllowedTransitions,
    canTransition,
    getSubStatuses,
  };
}
