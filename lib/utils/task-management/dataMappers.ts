import type { TaskData } from "@/lib/types/task-management"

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

    // Display UHID in the ID column
    const id = String((item["uhid"] ?? item["patient_id"] ?? index + 1) as string | number)
    // Use patient_id for navigation
    const patientId = String((item["patient_id"] ?? index + 1) as string | number)

    const fullName = (phi["name"] as string) || "Unknown Patient"
    const phone = (phi["mobile"] as string) || undefined

    const age = Number((phi["age"]) ?? 0)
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
    }
}
