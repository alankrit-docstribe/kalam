import { useState, useEffect } from "react"
import { apiClient } from "@/lib/utils/api-client"
import type { WorkflowCounts } from "@/lib/types/task-management"
import { mapWorkflowKeyToParam } from "@/lib/utils/task-management/apiHelpers"

export function useWorkflowCounts(
    departmentType: string,
    tab: "patient" | "task",
    defaultsInitialized: boolean
) {
    const [workflowCounts, setWorkflowCounts] = useState<WorkflowCounts | null>(null)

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
                const url = `/api/patients/counts?workflow=${workflowParam}&view_mode=${viewModeParam}`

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
    }, [departmentType, tab, defaultsInitialized])

    return workflowCounts
}
