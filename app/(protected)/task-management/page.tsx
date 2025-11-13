"use client"

import React, { Suspense, useEffect, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/context/auth-context"
import { usePatientSearch } from "@/hook/usePatientSearch"
import { useRouter } from "next/navigation"

// Import new hooks
import { usePersistentState } from "@/lib/hooks/task-management/usePersistentState"
import { useWorkflowBuckets } from "@/lib/hooks/task-management/useWorkflowBuckets"
import { useWorkflowCounts } from "@/lib/hooks/task-management/useWorkflowCounts"
import { usePatientData } from "@/lib/hooks/task-management/usePatientData"
import { useFilterDefaults } from "@/lib/hooks/task-management/useFilterDefaults"

// Import new components
import TaskManagementMobileHeader from "@/components/task-management/mobile/TaskManagementMobileHeader"
import TaskManagementFilters from "@/components/task-management/shared/TaskManagementFilters"
import TaskManagementPagination from "@/components/task-management/shared/TaskManagementPagination"

// Import existing components
import TaskCard from "@/components/task management/task-card"
import AdvancedTaskTable from "@/components/task management/advanced-task-table"

// Import utilities
import { computeStatusItems, computeCategoryItems, computeStatusesForCategory } from "@/lib/utils/task-management/filterHelpers"
import { mapPatientToTask } from "@/lib/utils/task-management/dataMappers"

// Import types
import type { TaskData } from "@/lib/types/task-management"

// Import constants
import { DEFAULT_WORKFLOW, DEFAULT_PAGE_SIZE, DEBOUNCE_DELAY_MS, MIN_SEARCH_LENGTH } from "@/lib/constants/task-management"

export default function Page() {
    const { user } = useAuth()
    const router = useRouter()

    // Persistent state
    const [tab, setTab] = usePersistentState<"patient" | "task">("taskManagement.tab", "patient")
    const [departmentType, setDepartmentType] = usePersistentState("taskManagement.departmentType", DEFAULT_WORKFLOW)
    const [activeStatusTab, setActiveStatusTab] = usePersistentState("taskManagement.activeStatusTab", "")
    const [activeTaskCategory, setActiveTaskCategory] = usePersistentState("taskManagement.activeTaskCategory", "")

    // Local state
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
    const [currentPage, setCurrentPage] = useState<number>(1)
    const [pageSize, setPageSize] = useState<number>(DEFAULT_PAGE_SIZE)

    // Use local state for defaultsInitialized to ensure re-initialization on page mount
    // This ensures data is always fetched when navigating to the page
    const [defaultsInitialized, setDefaultsInitialized] = useState(false)

    // Search functionality
    const { results: searchResults, search: searchPatients, clearResults } = usePatientSearch()

    // Custom hooks
    const workflowBuckets = useWorkflowBuckets()
    const workflowCounts = useWorkflowCounts(departmentType, tab, defaultsInitialized)
    const { patients, loading, error } = usePatientData({
        departmentType,
        tab,
        activeStatusTab,
        activeTaskCategory,
        currentPage,
        pageSize,
        workflowBuckets,
        workflows: user?.workflows,
        defaultsInitialized
    })

    // Initialize filter defaults
    useFilterDefaults({
        departmentType,
        tab,
        workflowBuckets,
        workflows: user?.workflows,
        workflowCounts,
        activeStatusTab,
        activeTaskCategory,
        setActiveStatusTab,
        setActiveTaskCategory,
        setDefaultsInitialized
    })

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery)
        }, DEBOUNCE_DELAY_MS)
        return () => clearTimeout(timer)
    }, [searchQuery])

    // Trigger search when debounced query changes
    useEffect(() => {
        if (debouncedSearchQuery.trim().length >= MIN_SEARCH_LENGTH) {
            searchPatients({ q: debouncedSearchQuery, page: 1, page_size: 10 })
        } else {
            clearResults()
        }
    }, [debouncedSearchQuery, searchPatients, clearResults])

    // Handle patient click
    const handlePatientClick = (patientId: string) => {
        router.push(`/patient/${patientId}`)
        setSearchOpen(false)
        setSearchQuery("")
        clearResults()
    }

    // Computed values for filters
    const currentWorkflowBuckets = useMemo(() => {
        return workflowBuckets[departmentType.toLowerCase()] || []
    }, [departmentType, workflowBuckets])

    const currentWorkflow = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        const workflows = user?.workflows || []
        const codeMap: Record<string, string[]> = {
            opd: ["opd", "OPD"],
            ipd: ["ipd", "IPD"],
            cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
            gynae: ["gynae_workflow", "GYNAE_WORKFLOW", "gynae", "GYNAE"],
        }
        const codes = codeMap[workflowKey] || []
        return workflows.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )
    }, [departmentType, user?.workflows])

    const statusItems = useMemo(() => {
        return computeStatusItems(
            departmentType.toLowerCase(),
            currentWorkflowBuckets,
            workflowCounts,
            tab
        )
    }, [departmentType, currentWorkflowBuckets, workflowCounts, tab])

    const categoryItems = useMemo(() => {
        return computeCategoryItems(
            departmentType.toLowerCase(),
            currentWorkflow,
            workflowCounts,
            tab
        )
    }, [departmentType, currentWorkflow, workflowCounts, tab])

    const statusesForCategory = useMemo(() => {
        return computeStatusesForCategory(
            departmentType.toLowerCase(),
            currentWorkflowBuckets,
            workflowCounts,
            activeTaskCategory,
            user?.workflows,
            tab
        )
    }, [departmentType, currentWorkflowBuckets, workflowCounts, activeTaskCategory, user?.workflows, tab])

    // Merge search results with workflow patients
    const taskData = useMemo(() => {
        if (debouncedSearchQuery.trim().length >= MIN_SEARCH_LENGTH) {
            return searchResults.map((result, index) => mapPatientToTask(result as unknown as Record<string, unknown>, index))
        }
        return patients
    }, [debouncedSearchQuery, searchResults, patients])

    // Pagination calculations
    const totalItems = taskData.length
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
    const pagedData = useMemo(() => {
        const start = (currentPage - 1) * pageSize
        return taskData.slice(start, start + pageSize)
    }, [taskData, currentPage, pageSize])

    // Clamp page when data changes
    useEffect(() => {
        const pages = Math.max(1, Math.ceil(totalItems / pageSize))
        if (currentPage > pages) {
            setCurrentPage(pages)
        }
        if (totalItems === 0 && currentPage !== 1) {
            setCurrentPage(1)
        }
    }, [totalItems, pageSize, currentPage])

    // Handle workflow changes only (not tab changes)
    const previousDepartmentType = React.useRef(departmentType)
    useEffect(() => {
        // Only clear filters when workflow actually changes, not on initial mount
        if (previousDepartmentType.current !== departmentType) {
            setActiveStatusTab("")
            setActiveTaskCategory("")
            setDefaultsInitialized(false)
            previousDepartmentType.current = departmentType
        }
    }, [departmentType, setActiveStatusTab, setActiveTaskCategory, setDefaultsInitialized])

    // Handle workflow/tab interaction
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()
        // When switching to IPD or Cancer, switch to patient view
        // Gynae always uses task view
        if (workflowKey === "ipd" || workflowKey === "cancer") {
            if (tab === "task") {
                setTab("patient")
            }
        } else if (workflowKey === "gynae") {
            // Gynae always uses task view
            if (tab !== "task") {
                setTab("task")
            }
        }
    }, [departmentType, tab, setTab])

    // Handle tab changes within same workflow
    // Store previous tab to detect actual changes
    const previousTab = React.useRef(tab)
    useEffect(() => {
        const workflowKey = departmentType.toLowerCase()
        const tabChanged = previousTab.current !== tab

        // Only clear filters when tab actually changes (not on every render)
        if (tabChanged) {
            if (workflowKey === "opd") {
                // For OPD, clear task category and status when switching tabs
                setActiveTaskCategory("")
                setActiveStatusTab("")
                setDefaultsInitialized(false)
            } else if (tab === "patient" && workflowKey !== "cancer") {
                // For IPD patient view, clear task category and reinitialize
                setActiveTaskCategory("")
                setDefaultsInitialized(false)
            }
            previousTab.current = tab
        }

        // Gynae doesn't have tab switching (always task view), so we don't clear its filters here
    }, [tab, departmentType, setActiveTaskCategory, setActiveStatusTab, setDefaultsInitialized])

    return (
        <div className="min-h-screen flex bg-gray-50 overflow-hidden">
            <main className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
                {/* Mobile Header */}
                <TaskManagementMobileHeader
                    departmentType={departmentType}
                    tab={tab}
                    searchOpen={searchOpen}
                    searchQuery={searchQuery}
                    onDepartmentTypeChange={setDepartmentType}
                    onTabChange={setTab}
                    onSearchOpenChange={setSearchOpen}
                    onSearchQueryChange={setSearchQuery}
                />

                {/* Mobile Filters */}
                <div className="md:hidden">
                    <TaskManagementFilters
                        departmentType={departmentType}
                        tab={tab}
                        statusItems={
                            tab === "patient"
                                ? statusItems
                                : (activeTaskCategory ? statusesForCategory : [])
                        }
                        categoryItems={categoryItems}
                        activeStatusTab={activeStatusTab}
                        activeTaskCategory={activeTaskCategory}
                        onStatusSelect={setActiveStatusTab}
                        onCategorySelect={setActiveTaskCategory}
                    />
                </div>

                {/* Desktop Filter Bar (empty for now) */}
                <div className="hidden md:block sticky top-0 z-40 bg-background border-b border-border"></div>

                {/* Content */}
                <section className="px-4 flex-1 bg-gray-50 min-w-0 overflow-hidden pb-20 md:pb-0">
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
                                    timeAgo=""
                                    patientId={task.patientId}
                                />
                            ))}
                        </div>

                        {/* Desktop: Advanced Table View */}
                        <div className="hidden md:block">
                            <AdvancedTaskTable
                                tasks={pagedData}
                                departmentType={departmentType}
                                onDepartmentTypeChange={setDepartmentType}
                                viewTab={tab}
                                onViewTabChange={setTab}
                                searchQuery={searchQuery}
                                onSearchQueryChange={setSearchQuery}
                                activeStatusTab={activeStatusTab}
                                workflowBuckets={currentWorkflowBuckets}
                                secondaryRow={
                                    <TaskManagementFilters
                                        departmentType={departmentType}
                                        tab={tab}
                                        statusItems={
                                            tab === "patient"
                                                ? statusItems
                                                : (activeTaskCategory ? statusesForCategory : [])
                                        }
                                        categoryItems={categoryItems}
                                        activeStatusTab={activeStatusTab}
                                        activeTaskCategory={activeTaskCategory}
                                        onStatusSelect={setActiveStatusTab}
                                        onCategorySelect={setActiveTaskCategory}
                                    />
                                }
                            />
                        </div>

                        {/* Pagination */}
                        <TaskManagementPagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            pageSize={pageSize}
                            totalItems={totalItems}
                            searchQuery={debouncedSearchQuery}
                            onPageChange={setCurrentPage}
                            onPageSizeChange={setPageSize}
                        />
                    </Suspense>
                </section>
            </main>
        </div>
    )
}