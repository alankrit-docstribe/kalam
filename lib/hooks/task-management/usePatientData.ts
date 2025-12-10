import { useState, useEffect } from "react"
import { apiClient } from "@/lib/utils/api-client"
import type { TaskData, Bucket, Workflow, ObstetricsFilters } from "@/lib/types/task-management"
import { mapPatientToTask } from "@/lib/utils/task-management/dataMappers"
import { mapWorkflowKeyToParam, getBucketParam, parsePaginatedApiResponse } from "@/lib/utils/task-management/apiHelpers"
import { DEFAULT_OBSTETRICS_FILTERS, WORKFLOW_CODE_MAP } from "@/lib/constants/task-management"

interface UsePatientDataParams {
    departmentType: string
    tab: "patient" | "task"
    activeStatusTab: string
    activeTaskCategory: string
    currentPage: number
    pageSize: number
    workflowBuckets: Record<string, Bucket[]>
    workflows: Workflow[] | undefined
    defaultsInitialized: boolean
    paginationReady: boolean
    activeFilters?: Record<string, string[]>
    workflowFilterConfig?: Record<string, string[]>
}

export function usePatientData(params: UsePatientDataParams) {
    const {
        departmentType,
        tab,
        activeStatusTab,
        activeTaskCategory,
        currentPage,
        pageSize,
        workflowBuckets,
        workflows,
        defaultsInitialized,
        paginationReady,
        activeFilters = {},
        workflowFilterConfig = {}
    } = params

    const [patients, setPatients] = useState<TaskData[]>([])
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>("")
    const [totalCount, setTotalCount] = useState<number>(0)
    const [totalPages, setTotalPages] = useState<number>(1)

    useEffect(() => {
        let ignore = false

        async function load() {
            try {
                // Wait for defaults and pagination state to be ready before making API calls
                if (!defaultsInitialized || !paginationReady) {
                    return
                }

                setLoading(true)
                setError("")

                // Determine the workflow type to send to API
                const workflowKey = departmentType.toLowerCase()
                const workflowParam = mapWorkflowKeyToParam(workflowKey)

                // Determine the bucket parameter based on workflow and active selections
                const bucketParam = getBucketParam(workflowKey, activeStatusTab, workflowBuckets)

                // Only make API call if we have both workflow and bucket
                if (!workflowParam || !bucketParam) {
                    if (!ignore) {
                        setPatients([])
                        setLoading(false)
                    }
                    return
                }

                // Determine view_mode based on tab and workflow
                // OPD: patient view uses "patient", task view uses "task"
                // IPD: always uses "patient" (no task view for IPD in requirements)
                // Cancer: always uses "task"
                // Gynae: always uses "task"
                let viewMode = "patient"
                if (workflowKey === "opd" && tab === "task") {
                    viewMode = "task"
                } else if (workflowKey === "cancer" || workflowKey === "gynae") {
                    viewMode = "task"
                }

                // Get task type code if activeTaskCategory is set
                // Only add action_type for:
                // 1. OPD task view (when tab === "task")
                // 2. IPD task view (when tab === "task")
                // 3. Cancer workflow (always needs it)
                // 4. Gynae workflow (always needs it)
                let actionTypeParam = ""
                const shouldIncludeActionType =
                    (workflowKey === "opd" && tab === "task") ||
                    (workflowKey === "ipd" && tab === "task") ||
                    workflowKey === "cancer" ||
                    workflowKey === "gynae"

                if (shouldIncludeActionType && activeTaskCategory) {
                    const workflow = workflows?.find(w => {
                        const codes = WORKFLOW_CODE_MAP[workflowKey] || []
                        return codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
                    })
                    const taskType = workflow?.task_types?.find(tt => tt.id === activeTaskCategory)
                    if (taskType?.code) {
                        actionTypeParam = taskType.code
                    }
                }

                // For cancer and gynae workflows, require both task type and bucket
                if ((workflowKey === "cancer" || workflowKey === "gynae") && !actionTypeParam) {
                    if (!ignore) {
                        setPatients([])
                        setLoading(false)
                    }
                    return
                }

                // Build the API URL with dynamic parameters
                let url = `/api/patients?workflow=${workflowParam}&bucket=${bucketParam}&view_mode=${viewMode}&page=${currentPage}&page_size=${pageSize}`
                if (actionTypeParam) {
                    url += `&action_type=${actionTypeParam}`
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

                const resp: unknown = await apiClient.get(url, {
                    headers: {
                        Accept: "application/json",
                    },
                })

                const paginatedData = parsePaginatedApiResponse(resp)

                if (!ignore) {
                    setPatients(paginatedData.items.map((it, idx) => mapPatientToTask(it as Record<string, unknown>, idx)))
                    setTotalCount(paginatedData.totalCount)
                    setTotalPages(paginatedData.totalPages)
                }
            } catch (e: unknown) {
                const message = e instanceof Error ? e.message : String(e)
                if (!ignore) setError(message || "Failed to load patients")
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        load()
        return () => { ignore = true }
    }, [
        departmentType,
        tab,
        activeStatusTab,
        activeTaskCategory,
        currentPage,
        pageSize,
        workflowBuckets,
        workflows,
        defaultsInitialized,
        paginationReady,
        activeFilters
    ])

    return { patients, loading, error, totalCount, totalPages }
}
