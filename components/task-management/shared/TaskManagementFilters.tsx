"use client"

import ChipRow from "@/components/task management/chip-row"
import type { ChipItem } from "@/lib/types/task-management"

interface TaskManagementFiltersProps {
    departmentType: string
    tab: "patient" | "task"
    statusItems: ChipItem[]
    categoryItems: ChipItem[]
    activeStatusTab: string
    activeTaskCategory: string
    onStatusSelect: (value: string) => void
    onCategorySelect: (value: string) => void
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
        onCategorySelect
    } = props

    const workflowKey = departmentType.toLowerCase()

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
            </div>
        </div>
    )
}
