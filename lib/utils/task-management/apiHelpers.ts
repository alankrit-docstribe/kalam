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

export interface PaginatedResponse {
    items: unknown[]
    totalCount: number
    page: number
    pageSize: number
    totalPages: number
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

export function parsePaginatedApiResponse(resp: unknown): PaginatedResponse {
    let items: unknown[] = []
    let totalCount = 0
    let page = 1
    let pageSize = 20
    let totalPages = 1

    if (Array.isArray(resp)) {
        items = resp as unknown[]
        totalCount = items.length
    } else if (resp && typeof resp === "object") {
        const r = resp as Record<string, unknown>

        // Check for direct pagination format: { patients: [], total_count: X, page: Y, page_size: Z, total_pages: W }
        const patientsArr = r["patients"] as unknown
        if (Array.isArray(patientsArr)) {
            items = patientsArr
            totalCount = typeof r["total_count"] === "number" ? r["total_count"] : items.length
            page = typeof r["page"] === "number" ? r["page"] : 1
            pageSize = typeof r["page_size"] === "number" ? r["page_size"] : 20
            totalPages = typeof r["total_pages"] === "number" ? r["total_pages"] : Math.ceil(totalCount / pageSize)
        } else {
            // Handle nested { data: { patients: [...], total_count: X, ... } }
            const data = r["data"] as Record<string, unknown> | undefined
            const nestedPatientsArr = (data?.["patients"] as unknown) || undefined
            if (Array.isArray(nestedPatientsArr)) {
                items = nestedPatientsArr
                totalCount = typeof data?.["total_count"] === "number" ? data["total_count"] : items.length
                page = typeof data?.["page"] === "number" ? data["page"] : 1
                pageSize = typeof data?.["page_size"] === "number" ? data["page_size"] : 20
                totalPages = typeof data?.["total_pages"] === "number" ? data["total_pages"] : Math.ceil(totalCount / pageSize)
            } else {
                // Fallbacks: results/data/items patterns
                const maybeTop = (r["results"] ?? r["items"]) as unknown
                if (Array.isArray(maybeTop)) {
                    items = maybeTop as unknown[]
                    totalCount = items.length
                } else if (data && typeof data === "object") {
                    const maybe = (data["results"] ?? data["items"]) as unknown
                    if (Array.isArray(maybe)) {
                        items = maybe as unknown[]
                        totalCount = items.length
                    }
                }
            }
        }
    }

    return {
        items,
        totalCount,
        page,
        pageSize,
        totalPages
    }
}

export function buildPatientApiUrl(params: ApiParams): string {
    let url = `/api/patients?workflow=${params.workflow}&bucket=${params.bucket}&view_mode=patient&page=${params.page}&page_size=${params.pageSize}`
    if (params.actionType) {
        url += `&action_type=${params.actionType}`
    }
    return url
}
