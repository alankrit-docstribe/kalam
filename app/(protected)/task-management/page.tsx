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

    // Default to IPD workflow on initial load (IPD > OPD > Cancer)
    const defaultWorkflow = "ipd"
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

    // Track if initial defaults have been set to prevent premature API calls
    const [defaultsInitialized, setDefaultsInitialized] = useState(false)

    // Buckets (cached in IndexedDB) - now stored per workflow type
    const [workflowBuckets, setWorkflowBuckets] = useState<Record<string, Bucket[]>>({
        opd: [],
        ipd: [],
        cancer: [],
    })

    // Workflow counts from API - two possible structures based on view_mode
    type TaskViewCounts = {
        task_types?: Record<string, Record<string, number>> // e.g., { "chemotherapy": { "PENDING": 1, "FRESH": 0 } }
    }
    type PatientViewCounts = {
        buckets?: Record<string, number> // e.g., { "FRESH": 4, "TODAYS": 1, "PENDING": 4 }
    }
    type WorkflowCounts = TaskViewCounts | PatientViewCounts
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

    const normalizeCreatedAt = (value: unknown): string | undefined => {
        const toIsoFromMs = (ms: number) => {
            const parsed = new Date(ms)
            return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
        }

        if (value instanceof Date) {
            return Number.isNaN(value.getTime()) ? undefined : value.toISOString()
        }

        if (typeof value === "number") {
            const milliseconds = value > 1e12 ? value : value * 1000
            return toIsoFromMs(milliseconds)
        }

        if (typeof value === "string") {
            const trimmed = value.trim()
            if (!trimmed) return undefined

            const numeric = Number(trimmed)
            if (!Number.isNaN(numeric)) {
                const milliseconds = numeric > 1e12 ? numeric : numeric * 1000
                const isoFromNumeric = toIsoFromMs(milliseconds)
                if (isoFromNumeric) return isoFromNumeric
            }

            const parsed = new Date(trimmed)
            return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
        }

        return undefined
    }

    // Map API patient item (see provided schema) to TaskData shape expected by table/cards
    function mapPatientToTask(item: Record<string, unknown>, index: number): TaskData {
        const phi = (item["phi"] as Record<string, unknown>) || {}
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
        const createdAt = normalizeCreatedAt(item["created_at"])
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
            clientUhid: (item["client_uhid"] as string) || undefined,
            specialty,
            diseaseCohort,
            patientTrajectory: "-",
            patientTimeline: "-",
            doctor,
            lastVisit,
            createdAt,
        }
    }

    // Fetch patients API - only when bucket or task type changes
    useEffect(() => {
        let ignore = false
        async function load() {
            try {
                // Wait for defaults to be initialized before making API calls
                if (!defaultsInitialized) {
                    return
                }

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
                    // For CANCER/IPD: activeStatusTab is already a status_code (e.g., "NEW", "FRESH")
                    bucketParam = activeStatusTab || ""
                }

                // Only make API call if we have both workflow and bucket
                if (!workflowParam || !bucketParam) {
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

                // For cancer workflow, require both task type and bucket
                if (workflowKey === "cancer" && !actionTypeParam) {
                    if (!ignore) {
                        setPatients([])
                        setLoading(false)
                    }
                    return
                }

                // Build the API URL with dynamic parameters
                let url = `/api/patients?workflow=${workflowParam}&bucket=${bucketParam}&view_mode=patient&page=${currentPage}&page_size=${pageSize}`
                if (actionTypeParam) {
                    url += `&action_type=${actionTypeParam}`
                }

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

                // Backend already filters by action_type, so we just use the response as-is
                if (!ignore) {
                    setPatients(items.map((it, idx) => mapPatientToTask(it as Record<string, unknown>, idx)))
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
    }, [departmentType, activeStatusTab, activeTaskCategory, currentPage, pageSize, workflowBuckets, user?.workflows, defaultsInitialized])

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

                // Note: We don't set defaults here for Cancer workflow that use task_types
                // Those will be set after workflow data loads in a separate useEffect
                const currentWorkflowKey = departmentType.toLowerCase()
                const currentBuckets = bucketsByWorkflow[currentWorkflowKey] || []

                // Set defaults for OPD and IPD workflows (which use buckets as statuses)
                if ((currentWorkflowKey === "opd" || currentWorkflowKey === "ipd") && !activeStatusTab && currentBuckets.length > 0) {
                    // Prioritize: TODAYS > NEW > PENDING > first bucket
                    const todaysBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "TODAYS" ||
                        b.name?.toUpperCase() === "TODAYS"
                    )
                    const newBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "NEW" ||
                        b.name?.toUpperCase() === "NEW"
                    )
                    const pendingBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "PENDING" ||
                        b.name?.toUpperCase() === "PENDING"
                    )
                    const defaultBucket = todaysBucket || newBucket || pendingBucket || currentBuckets[0]
                    setActiveStatusTab(defaultBucket.id)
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
    // Fetch workflow counts from API - ONLY ONCE on initial load per workflow
    useEffect(() => {
        let aborted = false
        async function fetchWorkflowCounts() {
            try {
                // Wait for defaults to be initialized before fetching counts
                if (!defaultsInitialized) {
                    return
                }

                const workflowKey = departmentType.toLowerCase()
                let workflowParam = ""
                if (workflowKey === "opd") {
                    workflowParam = "opd"
                } else if (workflowKey === "ipd") {
                    workflowParam = "ipd"
                } else if (workflowKey === "cancer") {
                    workflowParam = "cancer_workflow"
                }

                if (!workflowParam) {
                    return
                }

                // Build URL with counts endpoint - fetch ALL counts for the workflow
                // Use view_mode based on current tab (patient/task)
                const viewModeParam = tab === "patient" ? "patient" : "task"
                let url = `/api/patients/counts?workflow=${workflowParam}&view_mode=${viewModeParam}`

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
                // Error handling
            }
        }
        fetchWorkflowCounts()
        return () => { aborted = true }
    }, [departmentType, tab, defaultsInitialized]) // Refetch when workflow, tab, or defaults change

    // Set defaults for CANCER/IPD workflows based on workflow task_types and buckets
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()

        if (workflowKey === "opd" || (workflowKey === "ipd" && tab === "patient")) {
            // OPD and IPD patient view handled by bucket loading - mark as initialized
            setDefaultsInitialized(true)
            return
        }

        const workflows = user?.workflows || []

        const codeMap: Record<string, string[]> = {
            ipd: ["ipd", "IPD"],
            cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
        }
        const codes = codeMap[workflowKey] || []
        const workflow = workflows.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )

        if (!workflow) {
            setDefaultsInitialized(true) // Still mark as initialized to prevent hanging
            return
        }

        const currentBuckets = workflowBuckets[workflowKey] || []

        // Wait until buckets are loaded
        if (currentBuckets.length === 0) {
            return
        }

        let defaultsSet = false

        // Set default task category (task type) if none selected
        // For Cancer: always need task type (both patient and task view)
        // For IPD: only need task type in task view
        const needsTaskType = workflowKey === "cancer" || (workflowKey === "ipd" && tab === "task")

        if (needsTaskType && !activeTaskCategory && workflow.task_types && workflow.task_types.length > 0) {
            // For cancer workflow, default to "Chemotherapy" task type
            let defaultTaskType = workflow.task_types.find(tt => tt.is_active)
            if (workflowKey === "cancer") {
                const chemoTaskType = workflow.task_types.find(tt =>
                    tt.is_active && (
                        tt.name?.toLowerCase().includes("chemo") ||
                        tt.code?.toLowerCase().includes("chemo") ||
                        tt.name?.toLowerCase() === "chemotherapy"
                    )
                )
                if (chemoTaskType) {
                    defaultTaskType = chemoTaskType
                }
            }
            if (defaultTaskType) {
                setActiveTaskCategory(defaultTaskType.id)
                defaultsSet = true
            }
        }

        // Set default status (bucket) if none selected
        if (!activeStatusTab && currentBuckets.length > 0) {
            // Prioritize: TODAYS > NEW > PENDING > first bucket (for all workflows)
            const todaysBucket = currentBuckets.find(b =>
                b.bucket_code?.toUpperCase() === "TODAYS" ||
                b.name?.toUpperCase() === "TODAYS"
            )
            const newBucket = currentBuckets.find(b =>
                b.bucket_code?.toUpperCase() === "NEW" ||
                b.name?.toUpperCase() === "NEW"
            )
            const pendingBucket = currentBuckets.find(b =>
                b.bucket_code?.toUpperCase() === "PENDING" ||
                b.name?.toUpperCase() === "PENDING"
            )
            const defaultBucket = todaysBucket || newBucket || pendingBucket || currentBuckets[0]
            const bucketValue = defaultBucket.bucket_code || defaultBucket.name
            setActiveStatusTab(bucketValue)
            defaultsSet = true
        }

        // Mark defaults as initialized only after defaults are set or confirmed
        // For IPD patient view: only need activeStatusTab
        // For IPD task view: need both activeTaskCategory and activeStatusTab
        // For Cancer: always need both activeTaskCategory and activeStatusTab
        const isIpdPatientReady = workflowKey === "ipd" && tab === "patient" && activeStatusTab
        const isIpdTaskReady = workflowKey === "ipd" && tab === "task" && activeTaskCategory && activeStatusTab
        const isCancerReady = workflowKey === "cancer" && activeTaskCategory && activeStatusTab
        const isReady = defaultsSet || isIpdPatientReady || isIpdTaskReady || isCancerReady

        if (isReady) {
            setDefaultsInitialized(true)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [departmentType, tab, user?.workflows, workflowBuckets])

    // Ensure sensible selections when switching workflows
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()

        // When switching to IPD or Cancer from OPD task view, switch to patient view
        // since IPD and Cancer have different task view structures
        if ((workflowKey === "ipd" || workflowKey === "cancer") && tab === "task") {
            setTab("patient")
        }

        if (workflowKey === "opd") {
            // OPD doesn't use task categories in patient view
            // Clear activeTaskCategory to prevent it from being sent in API calls
            if (tab === "patient" && activeTaskCategory) {
                setActiveTaskCategory("")
            }
            const currentBuckets = workflowBuckets[workflowKey] || []
            if (currentBuckets.length > 0) {
                const currentValid = currentBuckets.some(b => b.id === activeStatusTab)
                if (!currentValid) {
                    // Prioritize: TODAYS > NEW > PENDING > first bucket
                    const todaysBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "TODAYS" ||
                        b.name?.toUpperCase() === "TODAYS"
                    )
                    const newBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "NEW" ||
                        b.name?.toUpperCase() === "NEW"
                    )
                    const pendingBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "PENDING" ||
                        b.name?.toUpperCase() === "PENDING"
                    )
                    const defaultBucket = todaysBucket || newBucket || pendingBucket || currentBuckets[0]
                    setActiveStatusTab(defaultBucket.id)
                }
            }
        } else if (workflowKey === "ipd") {
            // IPD only uses task categories in task view
            // Clear activeTaskCategory in patient view
            if (tab === "patient" && activeTaskCategory) {
                setActiveTaskCategory("")
            }
            const currentBuckets = workflowBuckets[workflowKey] || []
            if (currentBuckets.length > 0) {
                const currentValid = currentBuckets.some(b => b.id === activeStatusTab)
                if (!currentValid) {
                    // Prioritize: TODAYS > NEW > PENDING > first bucket
                    const todaysBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "TODAYS" ||
                        b.name?.toUpperCase() === "TODAYS"
                    )
                    const newBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "NEW" ||
                        b.name?.toUpperCase() === "NEW"
                    )
                    const pendingBucket = currentBuckets.find(b =>
                        b.bucket_code?.toUpperCase() === "PENDING" ||
                        b.name?.toUpperCase() === "PENDING"
                    )
                    const defaultBucket = todaysBucket || newBucket || pendingBucket || currentBuckets[0]
                    setActiveStatusTab(defaultBucket.id)
                }
            }
        }
        // Cancer is handled by the workflow data effect above
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [departmentType, tab])

    // Handle tab switching - set task type when switching to task view
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()

        // For IPD and OPD task view, ensure a task type is selected
        if ((workflowKey === "ipd" || workflowKey === "opd") && tab === "task" && !activeTaskCategory) {
            const workflows = user?.workflows || []
            const codes = workflowKey === "ipd" ? ["ipd", "IPD"] : ["opd", "OPD"]
            const workflow = workflows.find(w =>
                codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
            )

            if (workflow?.task_types && workflow.task_types.length > 0) {
                const defaultTaskType = workflow.task_types.find(tt => tt.is_active)
                if (defaultTaskType) {
                    setActiveTaskCategory(defaultTaskType.id)
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tab, departmentType])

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

    // Use search results if search query exists (backend search), otherwise use workflow patients
    const taskData = useMemo(() => {
        // If actively searching with a query
        if (debouncedSearchQuery.trim().length >= 2) {
            // Transform search results to TaskData format
            return searchResults.map((result, index) => mapPatientToTask(result as unknown as Record<string, unknown>, index))
        }
        // Default to workflow patients
        return patients
    }, [debouncedSearchQuery, searchResults, patients])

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
            // Use API counts for OPD based on view_mode
            const isPatientView = tab === "patient"
            let bucketCounts: Record<string, number> = {}

            if (isPatientView) {
                // Patient view: use buckets directly from response
                bucketCounts = (workflowCounts as PatientViewCounts)?.buckets || {}
            } else {
                // Task view: aggregate task_types data
                const taskTypes = (workflowCounts as TaskViewCounts)?.task_types || {}
                // Sum counts across all task types for each bucket
                Object.values(taskTypes).forEach((taskTypeData) => {
                    const counts = taskTypeData as Record<string, number>
                    Object.entries(counts).forEach(([bucketCode, count]) => {
                        bucketCounts[bucketCode] = (bucketCounts[bucketCode] || 0) + count
                    })
                })
            }

            return currentWorkflowBuckets.map(b => {
                // Match bucket by code (uppercase) - e.g., FRESH, PENDING, TODAYS
                const bucketCode = (b.bucket_code || b.name)?.toUpperCase()
                const count = bucketCounts[bucketCode] ?? 0
                return { label: b.name, value: b.id, count }
            })
        }
        // For other workflows (IPD, Cancer), buckets represent categories
        return []
    }, [departmentType, currentWorkflowBuckets, workflowCounts, tab])

    // Get current workflow object with task_types
    const currentWorkflow = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        const workflows = user?.workflows || []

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

        return workflow
    }, [departmentType, user?.workflows])

    const currentWorkflowCategoryItems = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        const isTaskView = tab === "task"

        // For OPD task view, use task_types from workflow
        if (workflowKey === "opd" && isTaskView) {
            if (currentWorkflow?.task_types && currentWorkflow.task_types.length > 0) {
                const taskTypes = (workflowCounts as TaskViewCounts)?.task_types || {}

                const items = currentWorkflow.task_types
                    .filter(tt => tt.is_active)
                    .map(tt => {
                        // Task view: sum all bucket counts for each task type
                        const taskTypeName = tt.name?.toLowerCase() || ""
                        const taskTypeCode = tt.code?.toLowerCase() || ""

                        // Try multiple matching strategies for task type names
                        const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                        const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                        // Find matching task type in counts (try multiple patterns)
                        const taskTypeData =
                            taskTypes[taskTypeName] ||
                            taskTypes[taskTypeCode] ||
                            taskTypes[nameWithUnderscore] ||
                            taskTypes[nameWithoutSpaces] ||
                            {}

                        // Sum all bucket counts for this task type
                        const count = Object.values(taskTypeData).reduce((sum, val) => sum + (val as number || 0), 0)

                        return {
                            label: tt.name,
                            value: tt.id,
                            count
                        }
                    })
                return items
            }
            return []
        }

        if (workflowKey !== "opd") {
            // For CANCER and IPD workflows, use task_types from workflow if available
            if (currentWorkflow?.task_types && currentWorkflow.task_types.length > 0) {
                // Check if we have task_types data (task view_mode) or buckets data (patient view_mode)
                const taskTypes = (workflowCounts as TaskViewCounts)?.task_types || {}
                const buckets = (workflowCounts as PatientViewCounts)?.buckets || {}

                const items = currentWorkflow.task_types
                    .filter(tt => tt.is_active)
                    .map(tt => {
                        let count = 0

                        if (isTaskView) {
                            // Task view: sum all bucket counts for each task type
                            const taskTypeName = tt.name?.toLowerCase() || ""
                            const taskTypeCode = tt.code?.toLowerCase() || ""

                            // Try multiple matching strategies for task type names
                            const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                            const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                            // Find matching task type in counts (try multiple patterns)
                            const taskTypeData =
                                taskTypes[taskTypeName] ||
                                taskTypes[taskTypeCode] ||
                                taskTypes[nameWithUnderscore] ||
                                taskTypes[nameWithoutSpaces] ||
                                {}

                            // Sum all bucket counts for this task type
                            count = Object.values(taskTypeData).reduce((sum, val) => sum + (val as number || 0), 0)
                        } else {
                            // Patient view: sum all bucket counts for all task types
                            count = Object.values(buckets).reduce((sum, val) => sum + (val as number || 0), 0)
                        }

                        return {
                            label: tt.name,
                            value: tt.id,
                            count
                        }
                    })
                return items
            }
            // Fallback to buckets if no task_types
            const items = currentWorkflowBuckets.map(b => ({ label: b.name, value: b.id, count: 0 }))
            return items
        }
        return []
    }, [departmentType, currentWorkflowBuckets, currentWorkflow, workflowCounts, tab])

    const currentWorkflowStatusesForCategory = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()

        if (workflowKey === "opd") {
            // For OPD, return empty as it uses a different pattern
            return []
        }

        const isPatientView = tab === "patient"
        let aggregatedBucketCounts: Record<string, number> = {}

        if (isPatientView) {
            // Patient view_mode: use buckets directly from response
            const buckets = (workflowCounts as PatientViewCounts)?.buckets || {}
            aggregatedBucketCounts = buckets
        } else {
            // Task view_mode: use task_types structure
            const taskTypes = (workflowCounts as TaskViewCounts)?.task_types || {}

            // For IPD workflow in patient view: sum counts across ALL task types for each bucket
            // For Cancer workflow or task view: use only the selected task type
            if (workflowKey === "ipd" && !activeTaskCategory) {
                // IPD Patient View: Aggregate all task types
                // Sum counts across all task types for each bucket
                Object.values(taskTypes).forEach((taskTypeData) => {
                    const bucketCounts = taskTypeData as Record<string, number>
                    Object.entries(bucketCounts).forEach(([bucketCode, count]) => {
                        aggregatedBucketCounts[bucketCode] = (aggregatedBucketCounts[bucketCode] || 0) + count
                    })
                })
            } else {
                // Cancer workflow or task view: use selected task type
                const workflow = user?.workflows?.find(w => {
                    const codes = workflowKey === "ipd" ? ["ipd", "IPD"] :
                        ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"]
                    return codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
                })
                const taskType = workflow?.task_types?.find(tt => tt.id === activeTaskCategory)
                const taskTypeName = taskType?.name?.toLowerCase() || ""
                const taskTypeCode = taskType?.code?.toLowerCase() || ""

                // Try multiple matching strategies
                const nameWithUnderscore = taskTypeName.replace(/\s+/g, '_')
                const nameWithoutSpaces = taskTypeName.replace(/\s+/g, '')

                const taskTypeData =
                    taskTypes[taskTypeName] ||
                    taskTypes[taskTypeCode] ||
                    taskTypes[nameWithUnderscore] ||
                    taskTypes[nameWithoutSpaces] ||
                    {}

                // Convert to aggregated format
                aggregatedBucketCounts = taskTypeData as Record<string, number>
            }
        }

        const items = currentWorkflowBuckets.map(b => {
            // Match bucket by code (uppercase) - e.g., FRESH, PENDING, TODAYS
            const bucketCode = (b.bucket_code || b.name)?.toUpperCase()
            const count = aggregatedBucketCounts[bucketCode] ?? 0
            return {
                label: b.name,
                value: b.bucket_code || b.name,
                count
            }
        })
        return items
    }, [departmentType, currentWorkflowBuckets, workflowCounts, activeTaskCategory, user?.workflows, tab])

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
                                <div className="mt-2 relative">
                                    <input
                                        type="text"
                                        placeholder="Search patients, tasks..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        autoFocus
                                        className="w-full h-11 pl-12 pr-3 rounded-lg bg-white border border-gray-300 text-sm sm:text-base text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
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
                                </div>
                            )
                        }
                    </div >

                    {tab === "patient" && departmentType === "opd" ? (
                        <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                            {/* OPD Patient View: Only show Status row, no task types */}
                            <ChipRow
                                title="Status"
                                items={currentWorkflowStatusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                onSelect={(v) => setActiveStatusTab(v)}
                            />
                        </div>
                    ) : tab === "patient" && departmentType !== "opd" ? (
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
                                {/* Status/Buckets row - for all non-OPD workflows */}
                                <ChipRow
                                    title="Status"
                                    items={currentWorkflowStatusesForCategory.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                    onSelect={(v) => setActiveStatusTab(v)}
                                />
                            </div>
                        </div>
                    ) : departmentType === "opd" && tab === "task" ? (
                        <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                            <div className="space-y-2">
                                {/* Task Type row - show task types with counts */}
                                {currentWorkflowCategoryItems.length > 0 && (
                                    <ChipRow
                                        title="Task Type"
                                        items={currentWorkflowCategoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                                        onSelect={(v) => setActiveTaskCategory(v)}
                                    />
                                )}
                                {/* Status row */}
                                <ChipRow
                                    title="Status"
                                    items={currentWorkflowStatusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                    onSelect={(v) => setActiveStatusTab(v)}
                                />
                            </div>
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
                                searchQuery={searchQuery}
                                onSearchQueryChange={setSearchQuery}
                                secondaryRow={
                                    departmentType === "opd"
                                        ? (
                                            // OPD workflow
                                            tab === "patient" ? (
                                                // OPD Patient View: Only show Status row
                                                <div className="flex flex-col gap-2">
                                                    <ChipRow
                                                        title="Status"
                                                        items={currentWorkflowStatusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                                        onSelect={(v) => setActiveStatusTab(v)}
                                                    />
                                                </div>
                                            ) : (
                                                // OPD Task View: Show both Task Type and Status
                                                <div className="flex flex-col gap-2">
                                                    {currentWorkflowCategoryItems.length > 0 && (
                                                        <ChipRow
                                                            title="Task Type"
                                                            items={currentWorkflowCategoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                                                            onSelect={(v) => setActiveTaskCategory(v)}
                                                        />
                                                    )}
                                                    <ChipRow
                                                        title="Status"
                                                        items={currentWorkflowStatusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                                                        onSelect={(v) => setActiveStatusTab(v)}
                                                    />
                                                </div>
                                            )
                                        )
                                        : (
                                            // Non-OPD workflows (Cancer, IPD)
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
                                }
                            />
                        </div>

                        {/* Pagination Controls */}
                        <div className="mt-3 flex items-center justify-between mx-8 md:gap-4">
                            <div className="flex items-center gap-2">
                                <div className="text-xs md:text-sm text-muted-foreground">
                                    {totalItems > 0
                                        ? `Showing ${(currentPage - 1) * pageSize + 1} -${Math.min(currentPage * pageSize, totalItems)} of ${totalItems} `
                                        : "No records"}
                                </div>
                                {debouncedSearchQuery.trim().length >= 2 && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                                        </svg>
                                        Search: &quot;{debouncedSearchQuery}&quot;
                                    </span>
                                )}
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
