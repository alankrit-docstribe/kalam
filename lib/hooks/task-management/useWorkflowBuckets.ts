import { useState, useEffect } from "react"
import { apiClient } from "@/lib/utils/api-client"
import { getBucketsFromDB, saveBucketsToDB } from "@/lib/utils/buckets-db"
import type { Bucket } from "@/lib/types/task-management"

export function useWorkflowBuckets() {
    const [workflowBuckets, setWorkflowBuckets] = useState<Record<string, Bucket[]>>({
        opd: [],
        ipd: [],
        cancer: [],
        gynae: [],
    })

    useEffect(() => {
        let aborted = false

        async function loadBuckets() {
            try {
                // Try IndexedDB first (fast, always fresh after login)
                const cached = await getBucketsFromDB()
                let data: Bucket[] | null = cached

                // If empty, fetch from API then store (fallback only)
                if (!data || !Array.isArray(data) || data.length === 0) {
                    const resp = await apiClient.get<Bucket[]>("/api/workflow/buckets", {
                        headers: { accept: "application/json" },
                    })
                    data = resp
                    // Persist for subsequent loads
                    await saveBucketsToDB(data)
                }

                if (aborted) return

                // Split by workflow type (OPD/IPD/CANCER/GYNAE) and sort by display_order
                const visible = (data || []).filter(b => b.is_visible !== false && b.is_active !== false)
                const byOrder = (arr: Bucket[]) => arr.slice().sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))

                const bucketsByWorkflow: Record<string, Bucket[]> = {
                    opd: byOrder(visible.filter(b => b.workflow_type === "OPD" || b.workflow_type === "opd")),
                    ipd: byOrder(visible.filter(b => b.workflow_type === "IPD" || b.workflow_type === "ipd")),
                    cancer: byOrder(visible.filter(b => b.workflow_type === "CANCER" || b.workflow_type === "cancer_workflow")),
                    gynae: byOrder(visible.filter(b => b.workflow_type === "GYNAE" || b.workflow_type === "gynae_workflow")),
                }

                setWorkflowBuckets(bucketsByWorkflow)
            } catch (e) {
                console.error("Failed to initialize workflow buckets:", e)
            }
        }

        loadBuckets()
        return () => { aborted = true }
    }, [])

    return workflowBuckets
}
