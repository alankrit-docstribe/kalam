import { useState, useEffect } from "react"
import { apiClient } from "@/lib/utils/api-client"
import type { Workflow, WorkflowCounts, ObstetricsFilters } from "@/lib/types/task-management"
import { mapWorkflowKeyToParam } from "@/lib/utils/task-management/apiHelpers"
import { DEFAULT_OBSTETRICS_FILTERS, WORKFLOW_CODE_MAP } from "@/lib/constants/task-management"

export function useWorkflowCounts(
    departmentType: string,
    tab: "patient" | "task",
    defaultsInitialized: boolean,
    options?: {
        workflows?: Workflow[]
        activeTaskCategory?: string
        activeFilters?: Record<string, string[]>
        workflowFilterConfig?: Record<string, string[]>
    }
) {
    const [workflowCounts, setWorkflowCounts] = useState<WorkflowCounts | null>(null)
    const {
        workflows,
        activeTaskCategory,
        activeFilters = {},
        workflowFilterConfig = {}
    } = options || {}

    useEffect(() => {
        let aborted = false

        async function fetchWorkflowCounts() {
            try {
                // Wait for defaults to be initialized before fetching counts
                if (!defaultsInitialized) {
                    return
                }

                const workflowKey = departmentType.toLowerCase()
                const workflowParam = mapWorkflowKeyToParam(workflowKey)

                if (!workflowParam) {
                    return
                }

                // Build URL with counts endpoint - fetch ALL counts for the workflow
                // Determine view_mode: Cancer and Gynae always use "task", OPD uses tab
                let viewModeParam = "patient"
                if (workflowKey === "cancer" || workflowKey === "gynae") {
                    viewModeParam = "task"
                } else if (workflowKey === "opd" && tab === "task") {
                    viewModeParam = "task"
                }
                let url = `/api/patients/counts?workflow=${workflowParam}&view_mode=${viewModeParam}`

                let actionTypeParam = ""
                const shouldIncludeActionType =
                    (workflowKey === "opd" && tab === "task") ||
                    (workflowKey === "ipd" && tab === "task") ||
                    workflowKey === "cancer" ||
                    workflowKey === "gynae"

                if (shouldIncludeActionType && activeTaskCategory && workflows) {
                    const codes = WORKFLOW_CODE_MAP[workflowKey] || []
                    const workflow = workflows.find(w =>
                        codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
                    )
                    const taskType = workflow?.task_types?.find(tt => tt.id === activeTaskCategory)
                    if (taskType?.code) {
                        actionTypeParam = taskType.code
                    }
                }

                if (actionTypeParam) {
                    url += `&action_type=${encodeURIComponent(actionTypeParam)}`
                }

                // Handle dynamic filters - only include filters that are valid for current workflow
                const filters: Record<string, any> = {}
                const validFilterKeys = Object.keys(workflowFilterConfig)
                
                if (activeFilters && Object.keys(activeFilters).length > 0) {
                    Object.entries(activeFilters).forEach(([key, values]) => {
                        // Only include this filter if it's defined in the current workflow's filter_config
                        if (!validFilterKeys.includes(key)) return
                        
                        if (values && values.length > 0) {
                            // Check if all values are boolean strings ("true"/"false")
                            const isBooleanFilter = values.every(v => typeof v === 'string' && (v.toLowerCase() === "true" || v.toLowerCase() === "false"))
                            
                            if (isBooleanFilter && values.length === 1) {
                                // For single boolean selection, send as boolean directly
                                filters[key] = values[0].toLowerCase() === "true"
                            } else {
                                // For multiple selections or non-boolean, send as array
                                filters[key] = values
                            }
                        }
                    })
                }

                if (Object.keys(filters).length > 0) {
                    url += `&filters=${encodeURIComponent(JSON.stringify(filters))}`
                }

                const response = await apiClient.get<{ success: boolean; data: WorkflowCounts }>(url, {
                    headers: { accept: "application/json" },
                })

                if (aborted) {
                    return
                }

                if (response?.success && response?.data) {
                    setWorkflowCounts(response.data)
                }
            } catch (e) {
                console.error("Failed to fetch workflow counts:", e)
            }
        }

        fetchWorkflowCounts()
        return () => { aborted = true }
    }, [
        departmentType,
        tab,
        defaultsInitialized,
        activeTaskCategory,
        workflows,
        activeFilters,
        workflowFilterConfig
    ])

    return workflowCounts
}
