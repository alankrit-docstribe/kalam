import type { TaskData } from "@/lib/types/task-management"
import { formatDateDDMMMYYYY } from "@/lib/utils"

export function normalizeCreatedAt(value: unknown): string | undefined {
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

export function mapPatientToTask(item: Record<string, unknown>, index: number): TaskData {
    const phi = (item["phi"] as Record<string, unknown>) || {}
    const clinical = (item["clinical_summary"] as Record<string, unknown>) || {}
    const meta = (clinical["meta"] as Record<string, unknown>) || {}
    const riskStrat = (clinical["risk_stratification"] as Record<string, unknown>) || {}
    const diffs = (clinical["differential_diagnoses"] as unknown[]) || []
    const visit = (item["visit"] as Record<string, unknown>) || {}

    // Display UHID in the ID column
    const id = String((item["uhid"] ?? item["patient_id"] ?? index + 1) as string | number)
    // Use patient_id for navigation
    const patientId = String((item["patient_id"] ?? index + 1) as string | number)

    const fullName = (phi["name"] as string) || "Unknown Patient"
    const phone = (phi["mobile"] as string) || undefined

    const age = Number((phi["age"]) ?? 0)
    const sex = String(phi["gender"] || "").toLowerCase()
    const gender = sex.startsWith("m") ? "Male" : sex.startsWith("f") ? "Female" : ("Male" as const)

    // Use visit.visit_date if available, otherwise fall back to meta or created_at
    const lastVisitRaw = (visit["visit_date"] as string) || (meta["last_visit_date"] as string) || (item["created_at"] as string) || null
    const lastVisit = lastVisitRaw ? formatDateDDMMMYYYY(lastVisitRaw) : "-"
    const createdAt = normalizeCreatedAt(item["created_at"])

    // Use visit.doctor_name if available, otherwise fall back to meta.primary_provider
    const doctor = (visit["doctor_name"] as string) || (meta["primary_provider"] as string) || "-"

    // Use visit.department if available, otherwise fall back to differential_diagnoses
    const firstDiff = (Array.isArray(diffs) && diffs.length > 0 ? (diffs[0] as Record<string, unknown>) : undefined)
    const specialty = (visit["department"] as string) || (firstDiff?.["department"] as string) || "-"
    const diseaseCohort = (firstDiff?.["disease_name"] as string) || "-"

    const riskCategory = String(riskStrat["risk_category"] || "").toLowerCase()
    const riskLevel: TaskData["riskLevel"] =
        riskCategory === "high" ? "High Risk" :
            riskCategory === "rising" ? "Rising Risk" :
                riskCategory === "medium" ? "Medium Risk" : "Low Risk"

    // Derive a basic status from API fields
    const statusRaw = String(item["agent_worked_status"] || "").toLowerCase().trim()
    let status: TaskData["status"] = "Not Worked"
    if (statusRaw === "completed") {
        status = "Completed"
    } else if (statusRaw === "worked" || statusRaw === "in_progress" || statusRaw === "in progress") {
        status = "Worked"
    }

    // Get the actual status from patient data
    const agentWorkedStatus = String(item["status"] || "")

    // Derive a simple task count signal from care gaps and revenue pending
    const careGaps = ((clinical["care_gaps_present"] as Record<string, unknown>)?.["gaps"] as unknown[]) || []
    const pending = (((clinical["operational_snapshot"] as Record<string, unknown>)?.["revenue_potential"] as Record<string, unknown>)?.["pending"] as unknown[]) || []
    const taskCount = (Array.isArray(careGaps) ? careGaps.length : 0) + (Array.isArray(pending) ? pending.length : 0)

    return {
        id,
        riskLevel,
        status,
        agentWorkedStatus,
        taskCount,
        name: fullName,
        age,
        gender,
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
        is_verified: (item["is_verified"] as boolean) || false,
    }
}
