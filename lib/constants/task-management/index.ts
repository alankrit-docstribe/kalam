// Task Management Constants

import type { ObstetricsFilters } from "@/lib/types/task-management"

export const JUST_CREATED_WINDOW_MINUTES = 5
export const DEFAULT_PAGE_SIZE = 20
export const DEFAULT_WORKFLOW = "ipd"
export const DEBOUNCE_DELAY_MS = 300
export const MIN_SEARCH_LENGTH = 2

export const WORKFLOW_CODE_MAP: Record<string, string[]> = {
    opd: ["opd", "OPD"],
    ipd: ["ipd", "IPD"],
    cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
    gynae: ["gynae_workflow", "GYNAE_WORKFLOW", "gynae", "GYNAE"],
}

export const BUCKET_PRIORITY = ["TODAYS", "NEW", "PENDING"]

export const DEFAULT_OBSTETRICS_FILTERS: ObstetricsFilters = {
    trimester: "all",
    eddPresent: "all"
}
