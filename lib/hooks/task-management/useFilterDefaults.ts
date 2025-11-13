import { useEffect } from "react"
import type { Bucket, Workflow, WorkflowCounts, TaskViewCounts, PatientViewCounts } from "@/lib/types/task-management"
import { findDefaultBucket } from "@/lib/utils/task-management/filterHelpers"
import { WORKFLOW_CODE_MAP } from "@/lib/constants/task-management"

interface UseFilterDefaultsParams {
    departmentType: string
    tab: "patient" | "task"
    workflowBuckets: Record<string, Bucket[]>
    workflows: Workflow[] | undefined
    workflowCounts: WorkflowCounts | null
    activeStatusTab: string
    activeTaskCategory: string
    setActiveStatusTab: (value: string) => void
    setActiveTaskCategory: (value: string) => void
    setDefaultsInitialized: (value: boolean) => void
}

export function useFilterDefaults(params: UseFilterDefaultsParams) {
    const {
        departmentType,
        tab,
        workflowBuckets,
        workflows,
        workflowCounts,
        activeStatusTab,
        activeTaskCategory,
        setActiveStatusTab,
        setActiveTaskCategory,
        setDefaultsInitialized
    } = params

    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()
        const currentBuckets = workflowBuckets[workflowKey] || []

        // Add a fallback timeout to ensure initialization happens even if data is slow to load
        const fallbackTimeout = setTimeout(() => {
            setDefaultsInitialized(true)
        }, 1500) // 1.5 second fallback timeout

        // Wait until buckets are loaded
        if (currentBuckets.length === 0) {
            return () => clearTimeout(fallbackTimeout)
        }

        // Helper function to find first non-empty bucket based on counts
        const findNonEmptyBucket = (buckets: Bucket[], counts: WorkflowCounts | null, usesTaskView: boolean = false): Bucket | undefined => {
            if (!counts) return findDefaultBucket(buckets)

            let bucketCounts: Record<string, number> = {}

            if (usesTaskView) {
                // For task view, aggregate counts from all task types
                const taskTypeCounts = (counts as TaskViewCounts)?.task_types
                if (taskTypeCounts) {
                    Object.values(taskTypeCounts).forEach((taskTypeData) => {
                        const data = taskTypeData as Record<string, number>
                        Object.entries(data).forEach(([bucketCode, count]) => {
                            bucketCounts[bucketCode] = (bucketCounts[bucketCode] || 0) + count
                        })
                    })
                }
            } else {
                // For patient view
                bucketCounts = (counts as PatientViewCounts)?.buckets || {}
            }

            // Try to find a bucket with count > 0
            if (Object.keys(bucketCounts).length > 0) {
                for (const bucket of buckets) {
                    const bucketCode = (bucket.bucket_code || bucket.name)?.toUpperCase()
                    if (bucketCounts[bucketCode] && bucketCounts[bucketCode] > 0) {
                        return bucket
                    }
                }
            }

            // Fallback to default bucket priority
            return findDefaultBucket(buckets)
        }

        // Handle OPD patient view - set default bucket if none selected
        if (workflowKey === "opd" && tab === "patient") {
            if (!activeStatusTab) {
                const defaultBucket = findNonEmptyBucket(currentBuckets, workflowCounts, false)
                if (defaultBucket) {
                    setActiveStatusTab(defaultBucket.id)
                }
            }
            clearTimeout(fallbackTimeout)
            setDefaultsInitialized(true)
            return () => clearTimeout(fallbackTimeout)
        }

        // Helper function to find first non-empty task type based on counts
        const findNonEmptyTaskType = (workflow: Workflow, counts: WorkflowCounts | null): string | undefined => {
            if (!workflow.task_types || workflow.task_types.length === 0) return undefined
            if (!counts) {
                // Fallback to first active task type
                return workflow.task_types.find(tt => tt.is_active)?.id
            }

            const taskTypeCounts = (counts as TaskViewCounts)?.task_types
            if (!taskTypeCounts) {
                return workflow.task_types.find(tt => tt.is_active)?.id
            }

            // Try to find a task type with data
            for (const taskType of workflow.task_types) {
                if (!taskType.is_active) continue

                const taskTypeName = taskType.name?.toLowerCase() || ""
                const taskTypeCode = taskType.code?.toLowerCase() || ""
                const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                // Try exact matches
                let taskTypeData =
                    taskTypeCounts[taskTypeName] ||
                    taskTypeCounts[taskTypeCode] ||
                    taskTypeCounts[nameWithUnderscore] ||
                    taskTypeCounts[nameWithoutSpaces]

                // Try fuzzy match
                if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                    const matchingKey = Object.keys(taskTypeCounts).find(key => {
                        const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                        const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                        const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                        return normalizedKey === normalizedName || normalizedKey === normalizedCode
                    })
                    if (matchingKey) {
                        taskTypeData = taskTypeCounts[matchingKey]
                    }
                }

                // Check if this task type has any data
                if (taskTypeData && Object.keys(taskTypeData).length > 0) {
                    const totalCount = Object.values(taskTypeData as Record<string, number>).reduce((sum, val) => sum + (val || 0), 0)
                    if (totalCount > 0) {
                        return taskType.id
                    }
                }
            }

            // Fallback to first active task type
            return workflow.task_types.find(tt => tt.is_active)?.id
        }

        // Handle IPD patient view - set default bucket if none selected
        if (workflowKey === "ipd" && tab === "patient") {
            if (!activeStatusTab) {
                const defaultBucket = findNonEmptyBucket(currentBuckets, workflowCounts, false)
                if (defaultBucket) {
                    const bucketValue = defaultBucket.bucket_code || defaultBucket.name
                    setActiveStatusTab(bucketValue)
                }
            }
            clearTimeout(fallbackTimeout)
            setDefaultsInitialized(true)
            return () => clearTimeout(fallbackTimeout)
        }

        // Handle Gynae workflow - always uses task view, need both task type and bucket
        if (workflowKey === "gynae") {
            const codes = WORKFLOW_CODE_MAP[workflowKey] || []
            const workflow = workflows?.find(w =>
                codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
            )

            if (!workflow) {
                clearTimeout(fallbackTimeout)
                setDefaultsInitialized(true)
                return () => clearTimeout(fallbackTimeout)
            }

            // Wait for buckets and workflow counts data to load
            if (currentBuckets.length === 0 || !workflowCounts) {
                return () => clearTimeout(fallbackTimeout)
            }

            // For gynae, we need both task type AND status bucket before marking as initialized
            // Track if we've set them in this render
            let willHaveTaskType = !!activeTaskCategory
            let willHaveStatusBucket = !!activeStatusTab

            // Set default task category (task type) if none selected
            if (!activeTaskCategory && workflow.task_types && workflow.task_types.length > 0) {
                const defaultTaskTypeId = findNonEmptyTaskType(workflow, workflowCounts)
                if (defaultTaskTypeId) {
                    setActiveTaskCategory(defaultTaskTypeId)
                    willHaveTaskType = true

                    // Now find and set the status bucket for this task type immediately
                    if (!activeStatusTab) {
                        const taskTypeCounts = (workflowCounts as TaskViewCounts)?.task_types
                        if (taskTypeCounts) {
                            const taskType = workflow.task_types?.find(tt => tt.id === defaultTaskTypeId)
                            if (taskType) {
                                const taskTypeName = taskType.name?.toLowerCase() || ""
                                const taskTypeCode = taskType.code?.toLowerCase() || ""
                                const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                                const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                                // Try to find the task type data
                                let taskTypeData =
                                    taskTypeCounts[taskTypeName] ||
                                    taskTypeCounts[taskTypeCode] ||
                                    taskTypeCounts[nameWithUnderscore] ||
                                    taskTypeCounts[nameWithoutSpaces]

                                // Try fuzzy match
                                if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                                    const matchingKey = Object.keys(taskTypeCounts).find(key => {
                                        const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                                        const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                                        const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                                        return normalizedKey === normalizedName || normalizedKey === normalizedCode
                                    })
                                    if (matchingKey) {
                                        taskTypeData = taskTypeCounts[matchingKey]
                                    }
                                }

                                // Find first bucket with count > 0 for this task type
                                const bucketCounts = taskTypeData as Record<string, number>
                                if (bucketCounts) {
                                    for (const bucket of currentBuckets) {
                                        const bucketCode = (bucket.bucket_code || bucket.name)?.toUpperCase()
                                        if (bucketCounts[bucketCode] && bucketCounts[bucketCode] > 0) {
                                            setActiveStatusTab(bucket.id)
                                            willHaveStatusBucket = true
                                            break
                                        }
                                    }
                                }

                                // Fallback to default bucket if no non-empty bucket found
                                if (!willHaveStatusBucket) {
                                    const defaultBucket = findDefaultBucket(currentBuckets)
                                    if (defaultBucket) {
                                        setActiveStatusTab(defaultBucket.id)
                                        willHaveStatusBucket = true
                                    }
                                }
                            }
                        }
                    }
                }
            } else if (activeTaskCategory && !activeStatusTab) {
                // Task type already exists, but status bucket doesn't - set it now
                const taskTypeCounts = (workflowCounts as TaskViewCounts)?.task_types
                if (taskTypeCounts) {
                    const taskType = workflow.task_types?.find(tt => tt.id === activeTaskCategory)
                    if (taskType) {
                        const taskTypeName = taskType.name?.toLowerCase() || ""
                        const taskTypeCode = taskType.code?.toLowerCase() || ""
                        const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                        const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                        // Try to find the task type data
                        let taskTypeData =
                            taskTypeCounts[taskTypeName] ||
                            taskTypeCounts[taskTypeCode] ||
                            taskTypeCounts[nameWithUnderscore] ||
                            taskTypeCounts[nameWithoutSpaces]

                        // Try fuzzy match
                        if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                            const matchingKey = Object.keys(taskTypeCounts).find(key => {
                                const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                                const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                                const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                                return normalizedKey === normalizedName || normalizedKey === normalizedCode
                            })
                            if (matchingKey) {
                                taskTypeData = taskTypeCounts[matchingKey]
                            }
                        }

                        // Find first bucket with count > 0 for this task type
                        const bucketCounts = taskTypeData as Record<string, number>
                        if (bucketCounts) {
                            for (const bucket of currentBuckets) {
                                const bucketCode = (bucket.bucket_code || bucket.name)?.toUpperCase()
                                if (bucketCounts[bucketCode] && bucketCounts[bucketCode] > 0) {
                                    setActiveStatusTab(bucket.id)
                                    willHaveStatusBucket = true
                                    break
                                }
                            }
                        }

                        // Fallback to default bucket if no non-empty bucket found
                        if (!willHaveStatusBucket) {
                            const defaultBucket = findDefaultBucket(currentBuckets)
                            if (defaultBucket) {
                                setActiveStatusTab(defaultBucket.id)
                                willHaveStatusBucket = true
                            }
                        }
                    }
                }
            }

            // Only mark as initialized when we will have BOTH task type AND status bucket
            if (willHaveTaskType && willHaveStatusBucket) {
                clearTimeout(fallbackTimeout)
                setDefaultsInitialized(true)
            }
            return () => clearTimeout(fallbackTimeout)
        }

        // Handle OPD task view - need both task type and bucket
        if (workflowKey === "opd" && tab === "task") {
            const codes = WORKFLOW_CODE_MAP[workflowKey] || []
            const workflow = workflows?.find(w =>
                codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
            )

            if (!workflow) {
                clearTimeout(fallbackTimeout)
                setDefaultsInitialized(true)
                return () => clearTimeout(fallbackTimeout)
            }

            let defaultsSet = false

            // Set default task category (task type) if none selected
            if (!activeTaskCategory && workflow.task_types && workflow.task_types.length > 0) {
                const defaultTaskTypeId = findNonEmptyTaskType(workflow, workflowCounts)
                if (defaultTaskTypeId) {
                    setActiveTaskCategory(defaultTaskTypeId)
                    defaultsSet = true
                }
            }

            // Set default status (bucket) if none selected
            // For OPD task view, need to find bucket with data for the selected task type
            if (!activeStatusTab && currentBuckets.length > 0 && activeTaskCategory) {
                // Find the task type data in counts
                const taskTypeCounts = (workflowCounts as TaskViewCounts)?.task_types
                if (taskTypeCounts) {
                    const taskType = workflow.task_types?.find(tt => tt.id === activeTaskCategory)
                    if (taskType) {
                        const taskTypeName = taskType.name?.toLowerCase() || ""
                        const taskTypeCode = taskType.code?.toLowerCase() || ""
                        const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                        const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                        // Try to find the task type data
                        let taskTypeData =
                            taskTypeCounts[taskTypeName] ||
                            taskTypeCounts[taskTypeCode] ||
                            taskTypeCounts[nameWithUnderscore] ||
                            taskTypeCounts[nameWithoutSpaces]

                        // Try fuzzy match
                        if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                            const matchingKey = Object.keys(taskTypeCounts).find(key => {
                                const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                                const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                                const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                                return normalizedKey === normalizedName || normalizedKey === normalizedCode
                            })
                            if (matchingKey) {
                                taskTypeData = taskTypeCounts[matchingKey]
                            }
                        }

                        // Find first bucket with count > 0 for this task type
                        const bucketCounts = taskTypeData as Record<string, number>
                        if (bucketCounts) {
                            for (const bucket of currentBuckets) {
                                const bucketCode = (bucket.bucket_code || bucket.name)?.toUpperCase()
                                if (bucketCounts[bucketCode] && bucketCounts[bucketCode] > 0) {
                                    setActiveStatusTab(bucket.id)
                                    defaultsSet = true
                                    break
                                }
                            }
                        }
                    }
                }

                // Fallback to default bucket if no non-empty bucket found
                if (!activeStatusTab) {
                    const defaultBucket = findDefaultBucket(currentBuckets)
                    if (defaultBucket) {
                        setActiveStatusTab(defaultBucket.id)
                        defaultsSet = true
                    }
                }
            }

            // Mark as initialized when both are set or confirmed
            const isReady = (activeTaskCategory && activeStatusTab) || defaultsSet
            if (isReady) {
                clearTimeout(fallbackTimeout)
                setDefaultsInitialized(true)
            }
            return () => clearTimeout(fallbackTimeout)
        }

        const codes = WORKFLOW_CODE_MAP[workflowKey] || []
        const workflow = workflows?.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )

        if (!workflow) {
            clearTimeout(fallbackTimeout)
            setDefaultsInitialized(true)
            return () => clearTimeout(fallbackTimeout)
        }

        let defaultsSet = false

        // Set default task category (task type) if none selected
        // For Cancer: always need task type (both patient and task view)
        // For IPD: only need task type in task view
        const needsTaskType = workflowKey === "cancer" || (workflowKey === "ipd" && tab === "task")

        if (needsTaskType && !activeTaskCategory && workflow.task_types && workflow.task_types.length > 0) {
            // For cancer workflow, try to default to "Chemotherapy" task type if it has data
            if (workflowKey === "cancer") {
                const chemoTaskType = workflow.task_types.find(tt =>
                    tt.is_active && (
                        tt.name?.toLowerCase().includes("chemo") ||
                        tt.code?.toLowerCase().includes("chemo") ||
                        tt.name?.toLowerCase() === "chemotherapy"
                    )
                )
                // Check if chemo has data, otherwise find any non-empty task type
                if (chemoTaskType) {
                    const defaultTaskTypeId = findNonEmptyTaskType(workflow, workflowCounts)
                    // If default found is chemo or chemo has no data, use the default
                    setActiveTaskCategory(chemoTaskType.id)
                    defaultsSet = true
                } else {
                    // No chemo found, use first non-empty task type
                    const defaultTaskTypeId = findNonEmptyTaskType(workflow, workflowCounts)
                    if (defaultTaskTypeId) {
                        setActiveTaskCategory(defaultTaskTypeId)
                        defaultsSet = true
                    }
                }
            } else {
                // For IPD task view, find first non-empty task type
                const defaultTaskTypeId = findNonEmptyTaskType(workflow, workflowCounts)
                if (defaultTaskTypeId) {
                    setActiveTaskCategory(defaultTaskTypeId)
                    defaultsSet = true
                }
            }
        }

        // Set default status (bucket) if none selected
        if (!activeStatusTab && currentBuckets.length > 0) {
            // Cancer always uses task view, IPD uses tab to determine
            const usesTaskView = workflowKey === "cancer" || (workflowKey === "ipd" && tab === "task")
            const defaultBucket = findNonEmptyBucket(currentBuckets, workflowCounts, usesTaskView)
            if (defaultBucket) {
                const bucketValue = defaultBucket.bucket_code || defaultBucket.name
                setActiveStatusTab(bucketValue)
                defaultsSet = true
            }
        }

        // Mark defaults as initialized only after defaults are set or confirmed
        const isIpdPatientReady = workflowKey === "ipd" && tab === "patient" && activeStatusTab
        const isIpdTaskReady = workflowKey === "ipd" && tab === "task" && activeTaskCategory && activeStatusTab
        const isCancerReady = workflowKey === "cancer" && activeTaskCategory && activeStatusTab
        const isReady = defaultsSet || isIpdPatientReady || isIpdTaskReady || isCancerReady

        if (isReady) {
            clearTimeout(fallbackTimeout)
            setDefaultsInitialized(true)
        }

        // Cleanup timeout on unmount
        return () => clearTimeout(fallbackTimeout)
    }, [
        departmentType,
        tab,
        workflowBuckets,
        workflows,
        workflowCounts,
        activeStatusTab,
        activeTaskCategory,
        setActiveStatusTab,
        setActiveTaskCategory,
        setDefaultsInitialized
    ])
}
