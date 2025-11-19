// Task Management Types
// Extracted from page.tsx and advanced-task-table.tsx

export type WorkflowType = "OPD" | "IPD" | "CANCER" | "GYNAE" | "opd" | "ipd" | "cancer_workflow" | "gynae_workflow"

export type SubBucket = {
    sub_bucket_name: string
    return_fields?: string[]
}

export type Bucket = {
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

export type TaskData = {
    id: string
    riskLevel: "High Risk" | "Rising Risk" | "Medium Risk" | "Low Risk"
    status: "Not Worked" | "Worked" | "Completed"
    agentWorkedStatus?: string
    taskCount: number
    name: string
    age: number
    gender: "Male" | "Female"
    patientId: string
    phone?: string
    clientUhid?: string
    specialty: string
    diseaseCohort: string
    patientTrajectory: string
    patientTimeline: string
    doctor: string
    lastVisit: string
    createdAt?: string
    is_verified?: boolean
}

export type TaskViewCounts = {
    task_types?: Record<string, Record<string, number>>
}

export type PatientViewCounts = {
    buckets?: Record<string, number>
}

export type WorkflowCounts = TaskViewCounts | PatientViewCounts

export type ChipItem = {
    label: string
    value: string
    count?: number
    active?: boolean
}

export type ObstetricsTrimesterFilter = "all" | "T1" | "T2" | "T3" | "unknown" | "not_pregnant"
export type ObstetricsEddFilter = "all" | "true" | "false"

export type ObstetricsFilters = {
    trimester: ObstetricsTrimesterFilter
    eddPresent: ObstetricsEddFilter
}

export type ApiParams = {
    workflow: string
    bucket: string
    actionType?: string
    page: number
    pageSize: number
}

export type Workflow = {
    id: string
    workflow_code?: string
    task_types?: TaskType[]
}

export type TaskType = {
    id: string
    name: string
    code?: string
    is_active: boolean
}
