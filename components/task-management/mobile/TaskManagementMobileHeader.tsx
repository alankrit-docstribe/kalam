"use client"

import { Button } from "@/components/ui/button"
import { useAvailableWorkflows } from "@/lib/hooks/use-available-workflows"

interface TaskManagementMobileHeaderProps {
    departmentType: string
    tab: "patient" | "task"
    searchOpen: boolean
    searchQuery: string
    filtersOpen: boolean
    showFilterToggle?: boolean
    onDepartmentTypeChange: (value: string) => void
    onTabChange: (value: "patient" | "task") => void
    onSearchOpenChange: (value: boolean) => void
    onSearchQueryChange: (value: string) => void
    onFilterToggle: () => void
}

export default function TaskManagementMobileHeader(props: TaskManagementMobileHeaderProps) {
    const {
        departmentType,
        tab,
        searchOpen,
        searchQuery,
        filtersOpen,
        showFilterToggle = false,
        onDepartmentTypeChange,
        onTabChange,
        onSearchOpenChange,
        onSearchQueryChange,
        onFilterToggle
    } = props

    const availableWorkflows = useAvailableWorkflows()

    return (
        <header className="md:hidden bg-[#1e3a5f] text-white sticky top-0 z-30">
            <div className="bg-white border-b border-gray-200 py-2">
                <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-0 overflow-x-auto scrollbar-hide flex-nowrap">
                    {/* Dynamic Workflow Tabs (OPD/IPD/Cancer) */}
                    <div className="shrink-0 flex items-center gap-0.5 sm:gap-1 rounded-full border border-primary/20 bg-primary/5 p-1 shadow-sm">
                        {availableWorkflows.map((workflow) => (
                            <button
                                key={workflow.code}
                                onClick={() => onDepartmentTypeChange(workflow.code.toLowerCase())}
                                className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                    departmentType === workflow.code.toLowerCase()
                                        ? "bg-primary text-white shadow"
                                        : "text-primary hover:bg-primary/10"
                                }`}
                            >
                                {workflow.label}
                            </button>
                        ))}
                    </div>

                    {/* Patient/Task toggle - Only show for OPD */}
                    {departmentType === "opd" && (
                        <div className="shrink-0 flex items-center gap-0.5 sm:gap-1 rounded-full border border-primary/20 bg-primary/5 p-1 shadow-sm">
                            <button
                                onClick={() => onTabChange("patient")}
                                className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                    tab === "patient" ? "bg-primary text-white shadow" : "text-primary hover:bg-primary/10"
                                }`}
                            >
                                Patient
                            </button>
                            <button
                                onClick={() => onTabChange("task")}
                                className={`rounded-full px-2.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                                    tab === "task" ? "bg-primary text-white shadow" : "text-primary hover:bg-primary/10"
                                }`}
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
                            onClick={() => onSearchOpenChange(!searchOpen)}
                        >
                            <svg width="20" height="20" className="sm:w-[22px] sm:h-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                        </Button>

                        {showFilterToggle && (
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Filter"
                                className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full ${filtersOpen ? "bg-primary text-white" : "text-gray-700 hover:bg-gray-100"}`}
                                onClick={onFilterToggle}
                                aria-pressed={filtersOpen}
                            >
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
                        )}
                    </div>
                </div>

                {/* Search Popup */}
                {searchOpen && (
                    <div className="mt-2 relative px-2">
                        <input
                            type="text"
                            placeholder="Search patients, tasks..."
                            value={searchQuery}
                            onChange={(e) => onSearchQueryChange(e.target.value)}
                            autoFocus
                            className="w-full h-11 pl-12 pr-3 rounded-lg bg-white border border-gray-300 text-sm sm:text-base text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                        />
                        <svg
                            className="absolute left-5 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    </div>
                )}
            </div>
        </header>
    )
}
