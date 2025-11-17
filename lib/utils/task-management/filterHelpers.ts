import type { Bucket, ChipItem, WorkflowCounts, TaskViewCounts, PatientViewCounts, Workflow } from "@/lib/types/task-management"
import { BUCKET_PRIORITY } from "@/lib/constants/task-management"

export function findDefaultBucket(buckets: Bucket[]): Bucket | undefined {
    if (buckets.length === 0) return undefined

    for (const priority of BUCKET_PRIORITY) {
        const bucket = buckets.find(b =>
            b.bucket_code?.toUpperCase() === priority ||
            b.name?.toUpperCase() === priority
        )
        if (bucket) return bucket
    }

    return buckets[0]
}

export function computeStatusItems(
    workflowKey: string,
    buckets: Bucket[],
    counts: WorkflowCounts | null,
    tab: string
): ChipItem[] {
    // Only show status items for workflows in patient view without task categories
    // OPD shows status items in patient view, IPD shows them in patient view
    // Gynae and Cancer never show status items (they always use task categories)
    const showStatusItems = (workflowKey === "opd" && tab === "patient") ||
                           (workflowKey === "ipd" && tab === "patient")

    if (!showStatusItems) return []

    const isPatientView = tab === "patient"
    let bucketCounts: Record<string, number> = {}

    if (isPatientView) {
        bucketCounts = (counts as PatientViewCounts)?.buckets || {}
    } else {
        const taskTypes = (counts as TaskViewCounts)?.task_types || {}
        Object.values(taskTypes).forEach((taskTypeData) => {
            const countsData = taskTypeData as Record<string, number>
            Object.entries(countsData).forEach(([bucketCode, count]) => {
                bucketCounts[bucketCode] = (bucketCounts[bucketCode] || 0) + count
            })
        })
    }

    return buckets.map(b => {
        const bucketCode = (b.bucket_code || b.name)?.toUpperCase()
        const count = bucketCounts[bucketCode] ?? 0
        // Use b.id for OPD, bucket_code/name for others (consistent with statusesForCategory)
        return {
            label: b.name,
            value: workflowKey === "opd" ? b.id : (b.bucket_code || b.name),
            count
        }
    })
}

export function computeCategoryItems(
    workflowKey: string,
    workflow: Workflow | undefined,
    counts: WorkflowCounts | null,
    tab: string
): ChipItem[] {
    const taskTypes = workflow?.task_types
    if (!taskTypes || taskTypes.length === 0) return []

    // Cancer and Gynae always use task view_mode structure, OPD/IPD use tab to determine
    const usesTaskViewStructure = workflowKey === "cancer" || workflowKey === "gynae" || tab === "task"
    const taskTypeCounts = (counts as TaskViewCounts)?.task_types || {}
    const buckets = (counts as PatientViewCounts)?.buckets || {}

    return taskTypes
        .filter(tt => tt.is_active)
        .map(tt => {
            let count = 0

            if (usesTaskViewStructure) {
                const taskTypeName = tt.name?.toLowerCase() || ""
                const taskTypeCode = tt.code?.toLowerCase() || ""

                // Try multiple variations to match API keys
                const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                // Also try matching against all keys in taskTypeCounts case-insensitively
                let taskTypeData: Record<string, number> = {}

                // First try exact matches
                taskTypeData =
                    taskTypeCounts[taskTypeName] ||
                    taskTypeCounts[taskTypeCode] ||
                    taskTypeCounts[nameWithUnderscore] ||
                    taskTypeCounts[nameWithoutSpaces]

                // If no match found, try case-insensitive search through all keys
                if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                    const matchingKey = Object.keys(taskTypeCounts).find(key => {
                        const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                        const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                        const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                        return normalizedKey === normalizedName || normalizedKey === normalizedCode
                    })
                    if (matchingKey) {
                        taskTypeData = taskTypeCounts[matchingKey] as Record<string, number>
                    }
                }

                const excludedKeys = new Set(["todays", "today", "pending"])
                count = Object.entries(taskTypeData || {}).reduce((sum, [bucketCode, val]) => {
                    const safeCode = bucketCode.toLowerCase()
                    if (excludedKeys.has(safeCode)) {
                        return sum
                    }
                    return sum + (val as number || 0)
                }, 0)
            } else {
                count = Object.values(buckets).reduce((sum, val) => sum + (val as number || 0), 0)
            }

            return {
                label: tt.name,
                value: tt.id,
                count
            }
        })
}

export function computeStatusesForCategory(
    workflowKey: string,
    buckets: Bucket[],
    counts: WorkflowCounts | null,
    activeTaskCategory: string,
    workflows: Workflow[] | undefined,
    tab: string
): ChipItem[] {
    // OPD, Gynae, Cancer, and IPD all use task view structure when in task view mode
    // Gynae and Cancer always use task view structure
    const usesTaskViewStructure = workflowKey === "cancer" || workflowKey === "gynae" || tab === "task"
    let aggregatedBucketCounts: Record<string, number> = {}

    if (!usesTaskViewStructure) {
        // IPD patient view: use buckets directly
        const bucketCounts = (counts as PatientViewCounts)?.buckets || {}
        aggregatedBucketCounts = bucketCounts
    } else {
        // OPD/Gynae task view, Cancer, or IPD task view: use task_types structure
        const taskTypes = (counts as TaskViewCounts)?.task_types || {}

        if ((workflowKey === "ipd" || workflowKey === "opd" || workflowKey === "gynae") && !activeTaskCategory) {
            // IPD/OPD/Gynae task view without specific task type: aggregate all
            Object.values(taskTypes).forEach((taskTypeData) => {
                const bucketCounts = taskTypeData as Record<string, number>
                Object.entries(bucketCounts).forEach(([bucketCode, count]) => {
                    aggregatedBucketCounts[bucketCode] = (aggregatedBucketCounts[bucketCode] || 0) + count
                })
            })
        } else {
            // OPD, Gynae, Cancer, or IPD with specific task type selected
            const codes = workflowKey === "ipd" ? ["ipd", "IPD"] :
                workflowKey === "opd" ? ["opd", "OPD"] :
                workflowKey === "gynae" ? ["gynae_workflow", "GYNAE_WORKFLOW", "gynae", "GYNAE"] :
                ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"]

            const workflow = workflows?.find(w => {
                return codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
            })
            const taskType = workflow?.task_types?.find(tt => tt.id === activeTaskCategory)
            const taskTypeName = taskType?.name?.toLowerCase() || ""
            const taskTypeCode = taskType?.code?.toLowerCase() || ""

            const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
            const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

            // Try exact matches first
            let taskTypeData =
                taskTypes[taskTypeName] ||
                taskTypes[taskTypeCode] ||
                taskTypes[nameWithUnderscore] ||
                taskTypes[nameWithoutSpaces]

            // If no match found, try case-insensitive fuzzy match
            if (!taskTypeData || Object.keys(taskTypeData).length === 0) {
                const matchingKey = Object.keys(taskTypes).find(key => {
                    const normalizedKey = key.toLowerCase().replace(/[_\s-]/g, '')
                    const normalizedName = taskTypeName.replace(/[_\s-]/g, '')
                    const normalizedCode = taskTypeCode.replace(/[_\s-]/g, '')
                    return normalizedKey === normalizedName || normalizedKey === normalizedCode
                })
                if (matchingKey) {
                    taskTypeData = taskTypes[matchingKey]
                }
            }

            aggregatedBucketCounts = (taskTypeData as Record<string, number>) || {}
        }
    }

    return buckets.map(b => {
        const bucketCode = (b.bucket_code || b.name)?.toUpperCase()
        const count = aggregatedBucketCounts[bucketCode] ?? 0
        return {
            label: b.name,
            value: workflowKey === "opd" ? b.id : (b.bucket_code || b.name),
            count
        }
    })
}
