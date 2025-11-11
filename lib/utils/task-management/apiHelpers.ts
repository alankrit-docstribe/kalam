import type { ApiParams, Bucket } from "@/lib/types/task-management"

export function mapWorkflowKeyToParam(workflowKey: string): string {
    if (workflowKey === "opd") return "opd"
    if (workflowKey === "ipd") return "ipd"
    if (workflowKey === "cancer") return "cancer_workflow"
    if (workflowKey === "gynae") return "gynae_workflow"
    return ""
}

export function getBucketParam(
    workflowKey: string,
    activeStatusTab: string,
    workflowBuckets: Record<string, Bucket[]>
): string {
    if (workflowKey === "opd") {
        const currentBuckets = workflowBuckets[workflowKey] || []
        const bucket = currentBuckets.find(b => b.id === activeStatusTab)
        return bucket?.bucket_code || bucket?.name || ""
    }
    return activeStatusTab || ""
}

export function parseApiResponse(resp: unknown): unknown[] {
    let items: unknown[] = []
    if (Array.isArray(resp)) {
        items = resp as unknown[]
    } else if (resp && typeof resp === "object") {
        const r = resp as Record<string, unknown>
        // Handle { data: { patients: [...] } }
        const data = r["data"] as Record<string, unknown> | undefined
        const patientsArr = (data?.["patients"] as unknown) || undefined
        if (Array.isArray(patientsArr)) {
            items = patientsArr as unknown[]
        } else {
            // Fallbacks: results/data/items patterns
            const maybeTop = (r["results"] ?? r["items"]) as unknown
            if (Array.isArray(maybeTop)) items = maybeTop as unknown[]
            else if (data && typeof data === "object") {
                const maybe = (data["results"] ?? data["items"]) as unknown
                if (Array.isArray(maybe)) items = maybe as unknown[]
            }
        }
    }
    return items
}

export function buildPatientApiUrl(params: ApiParams): string {
    let url = `/api/patients?workflow=${params.workflow}&bucket=${params.bucket}&view_mode=patient&page=${params.page}&page_size=${params.pageSize}`
    if (params.actionType) {
        url += `&action_type=${params.actionType}`
    }
    return url
}
