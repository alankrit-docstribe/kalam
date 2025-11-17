"use client"

import ChipRow from "@/components/task management/chip-row"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { ChipItem, ObstetricsFilters } from "@/lib/types/task-management"

const TRIMESTER_OPTIONS = [
    { label: "All trimesters", value: "all" },
    { label: "Trimester 1", value: "T1" },
    { label: "Trimester 2", value: "T2" },
    { label: "Trimester 3", value: "T3" },
    { label: "Not pregnant", value: "not_pregnant" },
    { label: "Unknown trimester", value: "unknown" }
]

const EDD_OPTIONS = [
    { label: "Any EDD status", value: "all" },
    { label: "EDD present", value: "true" },
    { label: "EDD missing", value: "false" }
]

interface TaskManagementFiltersProps {
    departmentType: string
    tab: "patient" | "task"
    statusItems: ChipItem[]
    categoryItems: ChipItem[]
    activeStatusTab: string
    activeTaskCategory: string
    onStatusSelect: (value: string) => void
    onCategorySelect: (value: string) => void
    showObstetricsFilters?: boolean
    obstetricsFilters?: ObstetricsFilters
    onObstetricsFiltersChange?: (value: ObstetricsFilters) => void
    obstetricsFiltersVisible?: boolean
}

export default function TaskManagementFilters(props: TaskManagementFiltersProps) {
    const {
        departmentType,
        tab,
        statusItems,
        categoryItems,
        activeStatusTab,
        activeTaskCategory,
        onStatusSelect,
        onCategorySelect,
        showObstetricsFilters = false,
        obstetricsFilters,
        onObstetricsFiltersChange,
        obstetricsFiltersVisible = true
    } = props

    const workflowKey = departmentType.toLowerCase()
    const canShowObstetricsFilters = Boolean(
        showObstetricsFilters &&
        obstetricsFilters &&
        onObstetricsFiltersChange &&
        obstetricsFiltersVisible
    )

    const handleTrimesterChange = (value: string) => {
        if (!canShowObstetricsFilters || !obstetricsFilters) return
        if (obstetricsFilters.trimester === value) return
        onObstetricsFiltersChange?.({ ...obstetricsFilters, trimester: value as ObstetricsFilters["trimester"] })
    }

    const handleEddChange = (value: string) => {
        if (!canShowObstetricsFilters || !obstetricsFilters) return
        if (obstetricsFilters.eddPresent === value) return
        onObstetricsFiltersChange?.({ ...obstetricsFilters, eddPresent: value as ObstetricsFilters["eddPresent"] })
    }

    // OPD Patient View: Only show Status row
    if (workflowKey === "opd" && tab === "patient") {
        return (
            <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                <ChipRow
                    title="Status"
                    items={statusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                    onSelect={onStatusSelect}
                />
            </div>
        )
    }

    // OPD Task View: Show both Task Type and Status
    if (workflowKey === "opd" && tab === "task") {
        return (
            <div className="sticky top-0 z-10 bg-white text-foreground py-2">
                <div className="space-y-2">
                    {categoryItems.length > 0 && (
                        <ChipRow
                            title="Task Type"
                            items={categoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                            onSelect={onCategorySelect}
                        />
                    )}
                    <ChipRow
                        title="Status"
                        items={statusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                        onSelect={onStatusSelect}
                    />
                </div>
            </div>
        )
    }

    // Cancer/Gynae/IPD workflows
    return (
        <div className="sticky top-0 z-10 bg-white text-foreground py-2">
            <div className="space-y-2">
                {/* Task Type row - for CANCER and GYNAE workflows */}
                {(workflowKey === "cancer" || workflowKey === "gynae") && categoryItems.length > 0 && (
                    <ChipRow
                        title="Task Type"
                        items={categoryItems.map(c => ({ ...c, active: activeTaskCategory === c.value }))}
                        onSelect={onCategorySelect}
                    />
                )}
                {/* Status row - for all non-OPD workflows */}
                {statusItems.length > 0 && (
                    <ChipRow
                        title="Status"
                        items={statusItems.map(s => ({ ...s, active: activeStatusTab === s.value }))}
                        onSelect={onStatusSelect}
                    />
                )}
                {canShowObstetricsFilters && obstetricsFilters && (
                    <div className="grid gap-2 sm:grid-cols-2 px-1">
                        <ObstetricsSelect
                            label="Trimester"
                            value={obstetricsFilters.trimester}
                            onChange={handleTrimesterChange}
                            options={TRIMESTER_OPTIONS}
                        />
                        <ObstetricsSelect
                            label="EDD Status"
                            value={obstetricsFilters.eddPresent}
                            onChange={handleEddChange}
                            options={EDD_OPTIONS}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}

interface ObstetricsSelectProps {
    label: string
    value: string
    options: { label: string; value: string }[]
    onChange: (value: string) => void
}

function ObstetricsSelect({ label, value, options, onChange }: ObstetricsSelectProps) {
    const labelId = `${label.replace(/\s+/g, "-").toLowerCase()}-label`
    return (
        <div className="flex flex-col gap-1" role="group" aria-label={label}>
            <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-wider select-none" id={labelId}>
                {label}
            </div>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger className="h-9" aria-labelledby={labelId}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}
