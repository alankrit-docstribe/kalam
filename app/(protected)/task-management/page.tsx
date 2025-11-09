"use client"

import { Suspense, useEffect, useMemo, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useAuthStore } from "@/stores/authStore"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react"
// import FilterChips from "../../../components/task management/filter-chips"
import TaskCard from "../../../components/task management/task-card"
import AdvancedTaskTable from "../../../components/task management/advanced-task-table"
import TaskFilters from "../../../components/task management/task-filters"
import PatientFilters from "../../../components/task management/patient-filters"
import ChipRow from "../../../components/task management/chip-row"
import type { TaskData } from "@/components/task management/advanced-task-table"
import { apiClient } from "@/lib/utils/api-client"
import { getBucketsFromDB, saveBucketsToDB } from "@/lib/utils/buckets-db"
import { useAvailableWorkflows } from "@/lib/hooks/use-available-workflows"
import { useAuth } from "@/lib/context/auth-context"
import { usePatientSearch } from "@/hook/usePatientSearch"
import { useRouter } from "next/navigation"

// Buckets API types (partial, only what we need)
type WorkflowType = "OPD" | "IPD" | "CANCER" | "opd" | "ipd" | "cancer_workflow"
type SubBucket = {
    sub_bucket_name: string
    return_fields?: string[]
}
type Bucket = {
    id: string
    workflow_type: WorkflowType
    name: string
    bucket_code?: string
    bucket_name?: string
    display_order?: number
    config?: {
        sub_buckets?: SubBucket[]
    }
    is_visible?: boolean
    is_active?: boolean
}

export default function Page() {
    const { logout } = useAuthStore()
    const { user } = useAuth()
    const availableWorkflows = useAvailableWorkflows()

    // Initialize state from localStorage if available
    const [tab, setTab] = useState<"patient" | "task">(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("taskManagement.tab")
            return (saved === "patient" || saved === "task") ? saved : "patient"
        }
        return "patient"
    })
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
    const searchRef = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const { results: searchResults, loading: searchLoading, search: searchPatients, clearResults } = usePatientSearch()

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery)
        }, 300)
        return () => clearTimeout(timer)
    }, [searchQuery])

    // Trigger search when debounced query changes
    useEffect(() => {
        if (debouncedSearchQuery.trim().length >= 2) {
            searchPatients({ q: debouncedSearchQuery, page: 1, page_size: 10 })
        } else {
            clearResults()
        }
    }, [debouncedSearchQuery, searchPatients, clearResults])

    // Close search when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setSearchOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    const handlePatientClick = (patientId: string) => {
        router.push(`/patient/${patientId}`)
        setSearchOpen(false)
        setSearchQuery("")
        clearResults()
    }

    // Use the first available workflow as default, or "OPD" as fallback
    const defaultWorkflow = availableWorkflows[0]?.code.toLowerCase() || "opd"
    const [departmentType, setDepartmentType] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("taskManagement.departmentType")
            return saved || defaultWorkflow
        }
        return defaultWorkflow
    })

    // Pagination
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [pageSize, setPageSize] = useState<number>(20)
    // Dynamic selections (ids/strings from API, not hardcoded)
    const [activeStatusTab, setActiveStatusTab] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("taskManagement.activeStatusTab")
            return saved || ""
        }
        return ""
    })
    const [activeTaskCategory, setActiveTaskCategory] = useState<string>(() => {
        if (typeof window !== "undefined") {
            const saved = localStorage.getItem("taskManagement.activeTaskCategory")
            return saved || ""
        }
        return ""
    })

    // Buckets (cached in IndexedDB) - now stored per workflow type
    const [workflowBuckets, setWorkflowBuckets] = useState<Record<string, Bucket[]>>({
        opd: [],
        ipd: [],
        cancer: [],
    })

    // Workflow counts from API
    type WorkflowCounts = {
        workflows: {
            cancer_workflow?: {
                bucket_counts?: Record<string, { name: string; count: number }>
                task_type_counts?: Record<string, number>
            }
            opd?: {
                bucket_counts?: Record<string, { name: string; count: number }>
            }
            ipd?: {
                bucket_counts?: Record<string, { name: string; count: number }>
            }
        }
    }
    const [workflowCounts, setWorkflowCounts] = useState<WorkflowCounts | null>(null)

    // OP hardcoded task categories (UI-only)
    const OP_CATEGORIES = useMemo(
        () => [
            { label: "Radiology", value: "radiology", count: 0 },
            { label: "Lab Tests", value: "lab_tests", count: 0 },
            { label: "Pharmacy", value: "pharmacy", count: 0 },
            { label: "Referrals", value: "referrals", count: 0 },
            { label: "Follow Up", value: "follow_up", count: 0 },
            { label: "Escalations", value: "escalations", count: 0 },
        ],
        []
    )
    const [activeOpCategory, setActiveOpCategory] = useState<string>(OP_CATEGORIES[0]?.value || "radiology")

    // Patients fetched from API
    const [patients, setPatients] = useState<TaskData[]>([])
    const [loading, setLoading] = useState<boolean>(false)
    const [error, setError] = useState<string>("")

    // Map API patient item (see provided schema) to TaskData shape expected by table/cards
    function mapPatientToTask(item: Record<string, unknown>, index: number): TaskData {
        const phi = (item["phi"] as Record<string, unknown>) || {}
        console.log("phi", phi)
        const clinical = (item["clinical_summary"] as Record<string, unknown>) || {}
        const meta = (clinical["meta"] as Record<string, unknown>) || {}
        const riskStrat = (clinical["risk_stratification"] as Record<string, unknown>) || {}
        const diffs = (clinical["differential_diagnoses"] as unknown[]) || []

        // Display UHID in the ID column
        const id = String((item["uhid"] ?? item["patient_id"] ?? index + 1) as string | number)
        // Use patient_id for navigation
        const patientId = String((item["patient_id"] ?? index + 1) as string | number)

        const fullName = (phi["name"] as string) || "Unknown Patient"
        const phone = (phi["mobile"] as string) || undefined

        const age = String((phi["age"]) ?? 0)
        const sex = String(phi["gender"] || "").toLowerCase()
        const gender = sex.startsWith("m") ? "Male" : sex.startsWith("f") ? "Female" : ("Male" as const)

        const lastVisit = (meta["last_visit_date"] as string) || (item["created_at"] as string) || "-"
        const doctor = (meta["primary_provider"] as string) || "-"

        const firstDiff = (Array.isArray(diffs) && diffs.length > 0 ? (diffs[0] as Record<string, unknown>) : undefined)
        const specialty = (firstDiff?.["department"] as string) || "-"
        const diseaseCohort = (firstDiff?.["disease_name"] as string) || "-"

        const riskCategory = String(riskStrat["risk_category"] || "").toLowerCase()
        const riskLevel: TaskData["riskLevel"] =
            riskCategory === "high" ? "High Risk" :
                riskCategory === "rising" ? "Rising Risk" :
                    riskCategory === "medium" ? "Medium Risk" : "Low Risk"

        // Derive a basic status from API fields
        const statusRaw = String(item["agent_worked_status"] || item["status"] || "")
        let status: TaskData["status"] = "Not Worked"
        if (/completed/i.test(statusRaw)) status = "Completed"
        else if (/worked|in[_\s-]*progress/i.test(statusRaw)) status = "Worked"

        // Derive a simple task count signal from care gaps and revenue pending
        const careGaps = ((clinical["care_gaps_present"] as Record<string, unknown>)?.["gaps"] as unknown[]) || []
        const pending = (((clinical["operational_snapshot"] as Record<string, unknown>)?.["revenue_potential"] as Record<string, unknown>)?.["pending"] as unknown[]) || []
        const taskCount = (Array.isArray(careGaps) ? careGaps.length : 0) + (Array.isArray(pending) ? pending.length : 0)

        return {
            id,
            riskLevel,
            status,
            taskCount,
            name: fullName,
            age: age,
            gender: gender,
            patientId,
            phone,
            specialty,
            diseaseCohort,
            patientTrajectory: "-",
            patientTimeline: "-",
            doctor,
            lastVisit,
        }
    }

    useEffect(() => {
        let ignore = false
        async function load() {
            try {
                setLoading(true)
                setError("")

                // Determine the workflow type to send to API
                const workflowKey = departmentType.toLowerCase()
                let workflowParam = ""

                // Map frontend workflow key to backend workflow parameter
                if (workflowKey === "opd") {
                    workflowParam = "opd"
                } else if (workflowKey === "ipd") {
                    workflowParam = "ipd"
                } else if (workflowKey === "cancer") {
                    workflowParam = "cancer_workflow"
                }

                // Determine the bucket parameter based on workflow and active selections
                let bucketParam = ""

                if (workflowKey === "opd") {
                    // For OPD: activeStatusTab is a bucket ID, look up the bucket
                    const currentBuckets = workflowBuckets[workflowKey] || []
                    const bucket = currentBuckets.find(b => b.id === activeStatusTab)
                    bucketParam = bucket?.bucket_code || bucket?.name || ""
                } else {
                    // For CANCER/IPD: activeStatusTab is already a status_code (e.g., "FOLLOWUP_TODAY")
                    bucketParam = activeStatusTab || ""
                }

                // Determine view mode based on the tab
                const viewMode = tab === "patient" ? "patient" : "task"

                // Only make API call if we have both workflow and bucket
                if (!workflowParam || !bucketParam) {
                    console.log("⚠️ [API] Skipping API call - missing workflow or bucket", { workflowParam, bucketParam })
                    if (!ignore) {
                        setPatients([])
                        setLoading(false)
                    }
                    return
                }

                // Get task type code if activeTaskCategory is set
                let actionTypeParam = ""
                if (activeTaskCategory) {
                    const workflow = user?.workflows?.find(w => {
                        const codes = workflowKey === "opd" ? ["opd", "OPD"] :
                            workflowKey === "ipd" ? ["ipd", "IPD"] :
                                ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"]
                        return codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
                    })
                    const taskType = workflow?.task_types?.find(tt => tt.id === activeTaskCategory)
                    if (taskType?.code) {
                        actionTypeParam = taskType.code
                    }
                }

                // Build the API URL with dynamic parameters
                let url = `/api/patients?workflow=${workflowParam}&bucket=${bucketParam}&view_mode=${viewMode}&page=${currentPage}&page_size=${pageSize}`
                if (actionTypeParam) {
                    url += `&action_type=${actionTypeParam}`
                }

                console.log("=".repeat(80))
                console.log("📡 [API REQUEST]")
                console.log("  Workflow:", workflowParam)
                console.log("  Bucket:", bucketParam)
                console.log("  Task Type:", actionTypeParam || "(all)")
                console.log("  View Mode:", viewMode)
                console.log("  Full URL:", url)
                console.log("=".repeat(80))
                const resp: unknown = await apiClient.get(url, {
                    headers: {
                        Accept: "application/json",
                    },
                })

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

                console.log("📡 [API RESPONSE] Received", items.length, "patients")
                if (items.length > 0) {
                    console.log("  Sample patient IDs:", items.slice(0, 3).map((p) => {
                        const patient = p as Record<string, unknown>
                        return patient.patient_id || patient.uhid
                    }).join(", "))
                }
                console.log("=".repeat(80))

                // Backend already filters by action_type, so we just use the response as-is
                if (!ignore) {
                    setPatients(items.map((it, idx) => mapPatientToTask(it as Record<string, unknown>, idx)))
                }
            } catch (e: unknown) {
                console.error("Failed to load patients:", e)
                const message = e instanceof Error ? e.message : String(e)
                if (!ignore) setError(message || "Failed to load patients")
            } finally {
                if (!ignore) setLoading(false)
            }
        }
        load()
        return () => { ignore = true }
    }, [departmentType, activeStatusTab, activeTaskCategory, tab, currentPage, pageSize, workflowBuckets, user?.workflows])

    // Load workflow buckets from IndexedDB (or API if empty) once on mount
    // Note: Buckets are automatically refreshed from API on every login via auth context,
    // so IndexedDB should always have fresh data when users navigate here after login.
    useEffect(() => {
        let aborted = false
        async function loadBuckets() {
            try {
                // 1) Try IndexedDB first (fast, always fresh after login)
                const cached = await getBucketsFromDB()
                let data: Bucket[] | null = cached
                // 2) If empty, fetch from API then store (fallback only)
                if (!data || !Array.isArray(data) || data.length === 0) {
                    // Use internal API route to avoid browser CORS
                    const resp = await apiClient.get<Bucket[]>("/api/workflow/buckets", {
                        headers: { accept: "application/json" },
                    })
                    data = resp
                    // Persist for subsequent loads
                    await saveBucketsToDB(data)
                }

                if (aborted) return

                // Split by workflow type (OPD/IPD/CANCER) and sort by display_order
                const visible = (data || []).filter(b => b.is_visible !== false && b.is_active !== false)
                const byOrder = (arr: Bucket[]) => arr.slice().sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))

                const bucketsByWorkflow: Record<string, Bucket[]> = {
                    opd: byOrder(visible.filter(b => b.workflow_type === "OPD" || b.workflow_type === "opd")),
                    ipd: byOrder(visible.filter(b => b.workflow_type === "IPD" || b.workflow_type === "ipd")),
                    cancer: byOrder(visible.filter(b => b.workflow_type === "CANCER" || b.workflow_type === "cancer_workflow")),
                }

                setWorkflowBuckets(bucketsByWorkflow)

                // Note: We don't set defaults here for Cancer/IPD workflows that use task_types
                // Those will be set after workflow data loads in a separate useEffect
                const currentWorkflowKey = departmentType.toLowerCase()
                const currentBuckets = bucketsByWorkflow[currentWorkflowKey] || []

                // Only set defaults for OPD workflow (which uses buckets as statuses)
                if (currentWorkflowKey === "opd" && !activeStatusTab && currentBuckets.length > 0) {
                    setActiveStatusTab(currentBuckets[0].id)
                }
            } catch (e) {
                console.error("Failed to initialize workflow buckets:", e)
            }
        }
        loadBuckets()
        return () => { aborted = true }
        // We intentionally run only once on mount for cache initialization
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    // Fetch workflow counts from API
    useEffect(() => {
        let aborted = false
        async function fetchWorkflowCounts() {
            try {
                console.log("=".repeat(80))
                console.log("🔄 [FETCHING COUNTS] Starting fetch at", new Date().toISOString())
                console.log("=".repeat(80))
                const response = await apiClient.get<{ success: boolean; data: WorkflowCounts }>("/api/workflow/counts", {
                    headers: { accept: "application/json" },
                })
                console.log("=".repeat(80))
                console.log("🔄 [FETCHING COUNTS] Response received at", new Date().toISOString())
                console.log("🔄 [FETCHING COUNTS] Full Response:", JSON.stringify(response, null, 2))
                console.log("=".repeat(80))
                if (aborted) {
                    console.log("🔄 [FETCHING COUNTS] Aborted, not setting state")
                    return
                }
                if (response?.success && response?.data) {
                    console.log("✅ [FETCHING COUNTS] SUCCESS! Setting workflow counts")
                    setWorkflowCounts(response.data)
                } else {
                    console.warn("⚠️ [FETCHING COUNTS] Invalid response format:", response)
                }
            } catch (e) {
                console.error("❌ [FETCHING COUNTS] ERROR:", e)
                console.error("❌ [FETCHING COUNTS] Error details:", JSON.stringify(e, Object.getOwnPropertyNames(e)))
            }
        }
        fetchWorkflowCounts()
        return () => { aborted = true }
    }, [departmentType]) // Refetch when department changes

    // Set defaults for CANCER/IPD workflows based on workflow task_types and buckets
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()
        console.log("🔷 [SET DEFAULTS] Workflow key:", workflowKey)

        if (workflowKey === "opd") return // OPD handled by bucket loading

        const workflows = user?.workflows || []
        console.log("🔷 [SET DEFAULTS] All workflows:", workflows)

        const codeMap: Record<string, string[]> = {
            ipd: ["ipd", "IPD"],
            cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
        }
        const codes = codeMap[workflowKey] || []
        const workflow = workflows.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )

        console.log("🔷 [SET DEFAULTS] Found workflow:", workflow)
        console.log("🔷 [SET DEFAULTS] Workflow task_types:", workflow?.task_types)

        if (!workflow) {
            console.warn("🔷 [SET DEFAULTS] No workflow found for", workflowKey)
            return
        }

        // Set default task category (task type) if none selected
        if (!activeTaskCategory && workflow.task_types && workflow.task_types.length > 0) {
            const firstTaskType = workflow.task_types.find(tt => tt.is_active)
            console.log("🔷 [SET DEFAULTS] Setting activeTaskCategory to:", firstTaskType?.id)
            if (firstTaskType) {
                setActiveTaskCategory(firstTaskType.id)
            }
        } else {
            console.log("🔷 [SET DEFAULTS] activeTaskCategory already set or no task_types:", activeTaskCategory)
        }

        // Set default status (bucket) if none selected
        const currentBuckets = workflowBuckets[workflowKey] || []
        console.log("🔷 [SET DEFAULTS] Current buckets for", workflowKey, ":", currentBuckets)
        if (!activeStatusTab && currentBuckets.length > 0) {
            const firstBucket = currentBuckets[0]
            const bucketValue = firstBucket.bucket_code || firstBucket.name
            console.log("🔷 [SET DEFAULTS] Setting activeStatusTab to:", bucketValue)
            setActiveStatusTab(bucketValue)
        } else {
            console.log("🔷 [SET DEFAULTS] activeStatusTab already set or no buckets:", activeStatusTab)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [departmentType, user?.workflows, workflowBuckets])

    // Ensure sensible selections when switching workflows
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()

        if (workflowKey === "opd") {
            // OPD uses buckets as statuses
            const currentBuckets = workflowBuckets[workflowKey] || []
            if (currentBuckets.length > 0) {
                const currentValid = currentBuckets.some(b => b.id === activeStatusTab)
                if (!currentValid) setActiveStatusTab(currentBuckets[0].id)
            }
        }
        // Cancer and IPD are handled by the workflow data effect above
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [departmentType])

    // Persist state to localStorage whenever it changes
    useEffect(() => {
        if (typeof window !== "undefined" && tab) {
            localStorage.setItem("taskManagement.tab", tab)
        }
    }, [tab])

    useEffect(() => {
        if (typeof window !== "undefined" && departmentType) {
            localStorage.setItem("taskManagement.departmentType", departmentType)
        }
    }, [departmentType])

    useEffect(() => {
        if (typeof window !== "undefined" && activeStatusTab) {
            localStorage.setItem("taskManagement.activeStatusTab", activeStatusTab)
        }
    }, [activeStatusTab])

    useEffect(() => {
        if (typeof window !== "undefined" && activeTaskCategory) {
            localStorage.setItem("taskManagement.activeTaskCategory", activeTaskCategory)
        }
    }, [activeTaskCategory])

    // For now, do not filter patients by bucket until patient API wiring is provided
    const taskData = useMemo(() => patients, [patients])

    // Derived pagination data
    const totalItems = taskData.length
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
    const pagedData = useMemo(() => {
        const start = (currentPage - 1) * pageSize
        return taskData.slice(start, start + pageSize)
    }, [taskData, currentPage, pageSize])

    // Clamp or reset page when data length or page size changes
    useEffect(() => {
        // If page is now out of range, move to last available page
        const pages = Math.max(1, Math.ceil(totalItems / pageSize))
        if (currentPage > pages) {
            setCurrentPage(pages)
        }
        // If new data arrives, keep on the same page if possible; if empty, go to page 1
        if (totalItems === 0 && currentPage !== 1) {
            setCurrentPage(1)
        }
    }, [totalItems, pageSize])

    // Derived UI lists - dynamically computed based on workflow type
    const currentWorkflowBuckets = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        return workflowBuckets[workflowKey] || []
    }, [departmentType, workflowBuckets])

    const currentWorkflowStatusItems = useMemo(() => {
        // For OPD workflow, buckets represent statuses
        const workflowKey = departmentType.toLowerCase()
        if (workflowKey === "opd") {
            const opdBucketCounts = workflowCounts?.workflows?.opd?.bucket_counts || {}
            console.log("🔢 [OPD COUNTS] opdBucketCounts:", opdBucketCounts)
            console.log("🔢 [OPD COUNTS] currentWorkflowBuckets:", currentWorkflowBuckets.map(b => ({ name: b.name, bucket_code: b.bucket_code, id: b.id })))

            return currentWorkflowBuckets.map(b => {
                // Try to find count by bucket_code first, then by name
                const countData = opdBucketCounts[b.bucket_code || ''] || opdBucketCounts[b.name] || null
                const count = countData?.count ?? 0
                console.log(`🔢 [OPD COUNTS] Bucket: ${b.name}, code: ${b.bucket_code}, count: ${count}`)
                return { label: b.name, value: b.id, count }
            })
        }
        // For other workflows (IPD, Cancer), buckets represent categories
        return []
    }, [departmentType, currentWorkflowBuckets, workflowCounts])

    // Get current workflow object with task_types
    const currentWorkflow = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        const workflows = user?.workflows || []

        console.log("🟦 [CURRENT WORKFLOW] Computing for:", workflowKey)
        console.log("🟦 [CURRENT WORKFLOW] Available workflows:", workflows?.map(w => w.workflow_code))

        // Map workflow keys to workflow_code patterns
        const codeMap: Record<string, string[]> = {
            opd: ["opd", "OPD"],
            ipd: ["ipd", "IPD"],
            cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
        }

        const codes = codeMap[workflowKey] || []
        const workflow = workflows.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )

        console.log("🟦 [CURRENT WORKFLOW] Found:", workflow?.workflow_code)
        console.log("🟦 [CURRENT WORKFLOW] task_types count:", workflow?.task_types?.length)
        console.log("🟦 [CURRENT WORKFLOW] statuses count:", workflow?.statuses?.length)

        return workflow
    }, [departmentType, user?.workflows])

    const currentWorkflowCategoryItems = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()

        console.log("🟩 [CATEGORY ITEMS] Computing for:", workflowKey)
        console.log("🟩 [CATEGORY ITEMS] currentWorkflow:", currentWorkflow?.workflow_code)
        console.log("🟩 [CATEGORY ITEMS] task_types:", currentWorkflow?.task_types)

        if (workflowKey !== "opd") {
            // For CANCER and IPD workflows, use task_types from workflow if available
            if (currentWorkflow?.task_types && currentWorkflow.task_types.length > 0) {
                const taskTypeCounts = workflowKey === "cancer"
                    ? workflowCounts?.workflows?.cancer_workflow?.task_type_counts || {}
                    : {}
                console.log("🔢 [TASK TYPE COUNTS]", taskTypeCounts)
                const items = currentWorkflow.task_types
                    .filter(tt => tt.is_active)
                    .map(tt => {
                        const count = taskTypeCounts[tt.name] ?? 0
                        console.log(`🔢 [TASK TYPE] ${tt.name}: ${count}`)
                        return {
                            label: tt.name,
                            value: tt.id,
                            count
                        }
                    })
                console.log("🟩 [CATEGORY ITEMS] Returning task_types:", items)
                return items
            }
            // Fallback to buckets if no task_types
            const items = currentWorkflowBuckets.map(b => ({ label: b.name, value: b.id, count: 0 }))
            console.log("🟩 [CATEGORY ITEMS] Fallback to buckets:", items)
            return items
        }
        console.log("🟩 [CATEGORY ITEMS] OPD - returning empty")
        return []
    }, [departmentType, currentWorkflowBuckets, currentWorkflow, workflowCounts])

    const currentWorkflowStatusesForCategory = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        console.log("🟨 [STATUS ITEMS] Computing for:", workflowKey)
        console.log("🟨 [STATUS ITEMS] currentWorkflowBuckets:", currentWorkflowBuckets)
        console.log("🟨 [STATUS ITEMS] workflowCounts:", workflowCounts)
        console.log("🟨 [STATUS ITEMS] workflowCounts?.workflows:", workflowCounts?.workflows)

        if (workflowKey === "opd") {
            // For OPD, return empty as it uses a different pattern
            console.log("🟨 [STATUS ITEMS] Returning empty for OPD")
            return []
        }

        console.log("🟨 [STATUS ITEMS] Processing non-OPD workflow")
        console.log("=".repeat(80))
        console.log("CHECKING BUCKET COUNTS DATA STRUCTURE")
        console.log("=".repeat(80))

        // For CANCER and IPD workflows, use buckets from IndexedDB
        // Each bucket represents a status (NEW, TODAYS, PENDING, BOOKING, etc.)
        const bucketCounts = workflowKey === "cancer"
            ? workflowCounts?.workflows?.cancer_workflow?.bucket_counts || {}
            : workflowKey === "ipd"
                ? workflowCounts?.workflows?.ipd?.bucket_counts || {}
                : {}

        console.log("🔢 [BUCKET COUNTS] workflowKey:", workflowKey)
        console.log("🔢 [BUCKET COUNTS] cancer_workflow exists?:", !!workflowCounts?.workflows?.cancer_workflow)
        console.log("🔢 [BUCKET COUNTS] bucket_counts exists?:", !!workflowCounts?.workflows?.cancer_workflow?.bucket_counts)
        console.log("🔢 [BUCKET COUNTS] bucketCounts OBJECT:", JSON.stringify(bucketCounts, null, 2))
        console.log("🔢 [BUCKET COUNTS] Available keys in API:", Object.keys(bucketCounts))
        console.log("=".repeat(80))

        const items = currentWorkflowBuckets.map(b => {
            // Try to find count by bucket_code first, then by bucket name
            const countData = bucketCounts[b.bucket_code || ''] || bucketCounts[b.name] || null
            const count = countData?.count ?? 0
            console.log(`🔢 [BUCKET] name: ${b.name}, bucket_code: ${b.bucket_code}, count: ${count}`)
            return {
                label: b.name,
                value: b.bucket_code || b.name,
                count
            }
        })
        console.log("🟨 [STATUS ITEMS] Returning workflow buckets as statuses:", items)
        console.log("🟨 [STATUS ITEMS] Bucket codes:", currentWorkflowBuckets.map(b => b.bucket_code))
        return items
    }, [departmentType, currentWorkflowBuckets, workflowCounts])

    return (
        < div className="min-h-screen flex bg-gray-50 overflow-hidden" >
            {/* Main Content Area */}
            < main className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden" >

                {/* Mobile Header */}
                < header className="md:hidden bg-[#1e3a5f] text-white sticky top-0 z-30 " >

                    {/* Tab Navigation Bar */}
                    <div className="bg-white border-b border-gray-200 py-2">
                        <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-0 overflow-x-auto scrollbar-hide flex-nowrap">
                            {/* Dynamic Workflow Tabs (OPD/IPD/Cancer) */}
                            <div className="shrink-0 flex items-center gap-0.5 sm:gap-1 rounded-full border border-primary/20 bg-primary/5 p-1 shadow-sm">
                                {availableWorkflows.map((workflow) => (
                                    <button
                                        key={workflow.code}
                                        onClick={() => setDepartmentType(workflow.code.toLowerCase())}
                                        className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${departmentType === workflow.code.toLowerCase()
                                            ? "bg-primary text-white shadow"
                                            : "text-primary hover:bg-primary/10"
                                            }`}
                                    >
                                        {workflow.label}
                                    </button>
                                ))}
                            </div>

                            {/* Patient/Task toggle - Only show when OPD is selected */}
                            {departmentType === "opd" && (
                                <div className="shrink-0 flex items-center gap-0.5 sm:gap-1 rounded-full border border-primary/20 bg-primary/5 p-1 shadow-sm">
                                    <button
                                        onClick={() => setTab("patient")}
                                        className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${tab === "patient" ? "bg-primary text-white shadow" : "text-primary hover:bg-primary/10"}`}
                                    >
                                        Patient
                                    </button>
                                    <button
                                        onClick={() => setTab("task")}
                                        className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${tab === "task" ? "bg-primary text-white shadow" : "text-primary hover:bg-primary/10"}`}
                                    >
                                        Task
                                    </button>
                                </div>
                            )}

                            {/* Action buttons */}
                            <div className="ml-auto flex items-center gap-2 sm:gap-3 pr-1.5 sm:pr-3 shrink-0">
                                {/* Search Icon */}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Search"
                                    className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 text-gray-700 hover:bg-gray-100 rounded-full"
                                    onClick={() => setSearchOpen(!searchOpen)}
                                >
                                    <svg width="20" height="20" className="sm:w-[22px] sm:h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="11" cy="11" r="8" />
                                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                </Button>

                                {/* Filter Icon */}
                                <Button variant="ghost" size="icon" aria-label="Filter" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 text-gray-700 hover:bg-gray-100 rounded-full">
                                    <svg width="20" height="20" className="sm:w-[22px] sm:h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <line x1="4" y1="21" x2="4" y2="14" />
                                        <line x1="4" y1="10" x2="4" y2="3" />
                                        <line x1="12" y1="21" x2="12" y2="12" />
                                        <line x1="12" y1="8" x2="12" y2="3" />
                                        <line x1="20" y1="21" x2="20" y2="16" />
                                        <line x1="20" y1="12" x2="20" y2="3" />
                                        <line x1="1" y1="14" x2="7" y2="14" />
                                        <line x1="9" y1="8" x2="15" y2="8" />
                                        <line x1="17" y1="16" x2="23" y2="16" />
                                    </svg>
                                </Button>
                            </div>
                        </div>

                        {/* Search Popup */}
                        {
                            searchOpen && (
                                <div className="mt-2 relative" ref={searchRef}>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Search patients by name, phone, or UHID..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            autoFocus
                                            className="w-full h-11 pl-12 pr-10 rounded-lg bg-white border border-gray-300 text-sm sm:text-base text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                        />
                                        <svg
                                            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <circle cx="11" cy="11" r="8" />
                                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                        </svg>
                                        {searchLoading && (
                                            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 animate-spin text-gray-500" />
                                        )}
                                    </div>

                                    {/* Search Results */}
                                    {searchQuery.length >= 2 && (
                                        <div className="mt-2 bg-white border border-gray-300 rounded-lg shadow-lg max-h-96 overflow-y-auto">
                                            {searchLoading && (
                                                <div className="p-4 text-center text-gray-500">
                                                    <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                                                    <p className="text-sm">Searching...</p>
                                                </div>
                                            )}

                                            {!searchLoading && searchResults.length === 0 && (
                                                <div className="p-4 text-center text-gray-500">
                                                    <p className="text-sm">No patients found for &quot;{searchQuery}&quot;</p>
                                                </div>
                                            )}

                                            {!searchLoading && searchResults.length > 0 && (
                                                <div>
                                                    {searchResults.map((patient) => (
                                                        <button
                                                            key={patient.patient_id}
                                                            onClick={() => handlePatientClick(patient.patient_id)}
                                                            className="w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                                                        >
                                                            <div className="flex justify-between items-start">
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-gray-900">
                                                                        {patient.phi.name || "Unknown"}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 mt-1">
                                                                        UHID: {patient.uhid}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        Phone: {patient.phi.mobile || "N/A"}
                                                                    </p>
                                                                </div>
                                                                <div className="text-right ml-2">
                                                                    {patient.is_verified && (
                                                                        <span className="text-xs text-green-600 font-medium">✓ Verified</span>
                                                                    )}
                                                                    {patient.workflow_code && (
                                                                        <p className="text-xs text-gray-500 mt-1 uppercase">
                                                                            {patient.workflow_code.replace(/_/g, " ")}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </button>
                                                    ))}
                                                    <div className="px-4 py-2 text-xs text-center text-gray-500 border-t border-gray-200">
                                                        Showing {searchResults.length} result{searchResults.length !== 1 ? "s" : ""}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        }
                    </div >

                    {tab === "patient" && departmentType === "opd" ? (
                        <div className="sticky top-0 z-10 bg-white text-foreground overflow-hidden">
                            <TaskFilters
                                categories={OP_CATEGORIES}
                                statuses={currentWorkflowStatusItems}
                                defaultCategory={activeOpCategory || OP_CATEGORIES[0]?.value}
                                defaultStatus={activeStatusTab || currentWorkflowStatusItems[0]?.value}
                                onCategoryChange={(value) => setActiveOpCategory(value)}
                                onStatusChange={(value) => setActiveStatusTab(value)}
                            />
                        </div>
                    ) : tab === "patient" && departmentType !== "opd" ? (
                        <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                            {(() => {
                                console.log("🎨 [RENDER NON-OPD] Rendering non-OPD patient view")
                                console.log("🎨 [RENDER NON-OPD] tab:", tab, "departmentType:", departmentType)
                                console.log("🎨 [RENDER NON-OPD] currentWorkflowCategoryItems length:", currentWorkflowCategoryItems.length)
                                console.log("🎨 [RENDER NON-OPD] currentWorkflowStatusesForCategory length:", currentWorkflowStatusesForCategory.length)
                                return null
                            })()}
                            <div className="space-y-2">
                                {/* Task Type row - only for CANCER workflow */}
                                {departmentType.toLowerCase() === "cancer" && currentWorkflowCategoryItems.length > 0 && (
                                    <ChipRow
                                        title="Task Type"
                                        items={currentWorkflowCategoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                                        onSelect={(v) => {
                                            console.log("🔵 [UI] Task Type selected:", v)
                                            setActiveTaskCategory(v)
                                        }}
                                    />
                                )}
                                {/* Status/Buckets row - for all non-OPD workflows */}
                                <ChipRow
                                    title="Status"
                                    items={currentWorkflowStatusesForCategory.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                    onSelect={(v) => {
                                        console.log("🔵 [UI] Status selected:", v)
                                        setActiveStatusTab(v)
                                    }}
                                />
                            </div>
                        </div>
                    ) : departmentType === "opd" && tab === "task" ? (
                        <div className="sticky top-0 z-10 bg-background text-foreground overflow-hidden">
                            <TaskFilters
                                categories={OP_CATEGORIES}
                                statuses={currentWorkflowStatusItems}
                                defaultStatus={activeStatusTab || currentWorkflowStatusItems[0]?.value}
                                defaultCategory={activeOpCategory || OP_CATEGORIES[0]?.value}
                                onStatusChange={(value) => setActiveStatusTab(value)}
                                onCategoryChange={(value) => setActiveOpCategory(value)}
                            />
                        </div>
                    ) : departmentType !== "opd" && tab === "task" ? (
                        <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                            <div className="space-y-2">
                                {/* Task Type row - only for CANCER workflow */}
                                {departmentType.toLowerCase() === "cancer" && currentWorkflowCategoryItems.length > 0 && (
                                    <ChipRow
                                        title="Task Type"
                                        items={currentWorkflowCategoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                                        onSelect={(v) => setActiveTaskCategory(v)}
                                    />
                                )}
                                {/* Status row - for all non-OPD workflows */}
                                <ChipRow
                                    title="Status"
                                    items={currentWorkflowStatusesForCategory.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                    onSelect={(v) => setActiveStatusTab(v)}
                                />
                            </div>
                        </div>
                    ) : ""
                    }
                </header >

                {/* Desktop Filter Bar */}
                < div className="hidden md:block sticky top-0 z-40 bg-background border-b border-border" >
                </div >
                {/* Content */}
                <section className="px-4 flex-1 bg-gray-50 min-w-0 overflow-hidden">
                    <Suspense
                        fallback={
                            <Card>
                                <CardContent className="py-8 text-sm text-muted-foreground">Loading tasks…</CardContent>
                            </Card>
                        }
                    >
                        {error && (
                            <Card className="mb-2">
                                <CardContent className="py-3 text-sm text-red-600">{error}</CardContent>
                            </Card>
                        )}
                        {loading && (
                            <Card className="mb-2">
                                <CardContent className="py-3 text-sm text-muted-foreground">Loading patients…</CardContent>
                            </Card>
                        )}
                        {/* Mobile: Card View */}
                        <div className="md:hidden grid grid-cols-1 gap-1 sm:gap-1.5 w-full min-w-0 overflow-hidden">
                            {pagedData.map((task) => (
                                <TaskCard
                                    key={task.id}
                                    name={task.name}
                                    badges={[
                                        { text: task.riskLevel },
                                        { text: task.status }
                                    ]}
                                    phone={task.phone}
                                    tasks={`${task.taskCount} tasks`}
                                    doctor={task.doctor}
                                    date={task.lastVisit}
                                    timeAgo="16 minutes ago"
                                    patientId={task.patientId}
                                />
                            ))}
                        </div>

                        {/* Desktop: Advanced Table View */}
                        <div className="hidden md:block">
                            <AdvancedTaskTable
                                tasks={pagedData}
                                departmentType={departmentType}
                                onDepartmentTypeChange={(v) => setDepartmentType(v)}
                                viewTab={tab}
                                onViewTabChange={(v) => setTab(v)}
                                secondaryRow={
                                    departmentType !== "opd"
                                        ? (
                                            <div className="flex flex-col gap-2">
                                                {/* Task Type row - only for CANCER workflow */}
                                                {departmentType.toLowerCase() === "cancer" && currentWorkflowCategoryItems.length > 0 && (
                                                    <ChipRow
                                                        title="Task Type"
                                                        items={currentWorkflowCategoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                                                        onSelect={(v) => setActiveTaskCategory(v)}
                                                    />
                                                )}
                                                {/* Status row - for all non-OPD workflows */}
                                                <ChipRow
                                                    title="Status"
                                                    items={currentWorkflowStatusesForCategory.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                                    onSelect={(v) => setActiveStatusTab(v)}
                                                />
                                            </div>
                                        )
                                        : (
                                            <div className="flex flex-col gap-2">
                                                <ChipRow
                                                    title="Task Type"
                                                    items={OP_CATEGORIES.map(c => ({ ...c, active: activeOpCategory === c.value }))}
                                                    onSelect={(v) => setActiveOpCategory(v)}
                                                />
                                                <ChipRow
                                                    title="Status"
                                                    items={currentWorkflowStatusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                                    onSelect={(v) => setActiveStatusTab(v)}
                                                />
                                            </div>
                                        )
                                }
                            />
                        </div>

                        {/* Pagination Controls */}
                        <div className="mt-3 flex items-center justify-between mx-8 md:gap-4">
                            <div className="text-xs md:text-sm text-muted-foreground">
                                {totalItems > 0
                                    ? `Showing ${(currentPage - 1) * pageSize + 1} -${Math.min(currentPage * pageSize, totalItems)} of ${totalItems} `
                                    : "No records"}
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="hidden md:flex items-center gap-2 text-sm">
                                    <span className="text-muted-foreground">Rows per page</span>
                                    <Select
                                        value={String(pageSize)}
                                        onValueChange={(v) => {
                                            const next = parseInt(v, 10)
                                            setPageSize(next)
                                            setCurrentPage(1)
                                        }}
                                    >
                                        <SelectTrigger className="h-8 w-[84px]">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="20">20</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        aria-label="Previous page"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </Button>
                                    <span className="min-w-[60px] text-center text-xs md:text-sm">
                                        Page {currentPage} / {totalPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="h-8 w-8"
                                        disabled={currentPage >= totalPages}
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        aria-label="Next page"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Suspense>
                </section >

                {/* Mobile Sidebar removed: now provided by global MobileNavbar */}
            </main >
        </div >
    )
}
