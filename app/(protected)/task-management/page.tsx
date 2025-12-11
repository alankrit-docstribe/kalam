"use client"

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/context/auth-context"
import { usePatientSearch } from "@/hook/usePatientSearch"
import { useRouter } from "next/navigation"
import { Filter } from "lucide-react";
import { MultiSelect } from "@/components/ui/multi-select";
import { Button } from "@/components/ui/button";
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
    const [activeFilters, setActiveFilters] = usePersistentState<Record<string, string[]>>("taskManagement.activeFilters", {})

    // Local state
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("")
    const [currentPage, setCurrentPage] = usePersistentState<number>("taskManagement.currentPage", 1)
    const [pageSize, setPageSize] = usePersistentState<number>("taskManagement.pageSize", DEFAULT_PAGE_SIZE)
    const [paginationReady, setPaginationReady] = useState(false)
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

    // Use local state for defaultsInitialized to ensure re-initialization on page mount
    // This ensures data is always fetched when navigating to the page
    const [defaultsInitialized, setDefaultsInitialized] = useState(false)

    // Search functionality
    const { results: searchResults, search: searchPatients, clearResults } = usePatientSearch()

    // Get the filter config for current workflow
    const currentWorkflowFilterConfig = useMemo(() => {
        const workflowKey = departmentType.toLowerCase()
        const workflows = user?.workflows || []
        const codeMap: Record<string, string[]> = {
            opd: ["opd", "OPD"],
            ipd: ["ipd", "IPD"],
            cancer: ["cancer_workflow", "CANCER_WORKFLOW", "cancer", "CANCER"],
            gynae: ["gynae_workflow", "GYNAE_WORKFLOW", "gynae", "GYNAE"],
        }
        const codes = codeMap[workflowKey] || []
        const workflow = workflows.find(w =>
            codes.some(code => w.workflow_code?.toLowerCase() === code.toLowerCase())
        )
        return workflow?.filter_config || {}
    }, [departmentType, user?.workflows])

    // Custom hooks
    const workflowBuckets = useWorkflowBuckets()
    const workflowCounts = useWorkflowCounts(departmentType, tab, defaultsInitialized, {
        workflows: user?.workflows,
        activeTaskCategory,
        activeFilters,
        workflowFilterConfig: currentWorkflowFilterConfig
    })
    const { patients, loading, error, totalCount, totalPages } = usePatientData({
        departmentType,
        tab,
        activeStatusTab,
        activeTaskCategory,
        currentPage,
        pageSize,
        workflowBuckets,
        workflows: user?.workflows,
        defaultsInitialized,
        paginationReady,
        activeFilters,
        workflowFilterConfig: currentWorkflowFilterConfig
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

    const activeTaskType = useMemo(() => {
        if (!currentWorkflow?.task_types) return undefined
        return currentWorkflow.task_types.find(tt => tt.id === activeTaskCategory)
    }, [currentWorkflow, activeTaskCategory])

    const handleFiltersChange = useCallback((filters: Record<string, string[]>) => {
        setActiveFilters(filters)
    }, [setActiveFilters])

    const handleSearchOpenChange = useCallback((value: boolean) => {
        setSearchOpen(value)
        if (value) {
            setMobileFiltersOpen(false)
        }
    }, [setMobileFiltersOpen, setSearchOpen])

    const handleFilterToggle = useCallback(() => {
        setMobileFiltersOpen(prev => {
            const next = !prev
            if (next) {
                setSearchOpen(false)
            }
            return next
        })
    }, [setMobileFiltersOpen, setSearchOpen])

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

    useEffect(() => {
        if (typeof window === "undefined" || paginationReady) return

        const savedPage = localStorage.getItem("taskManagement.currentPage")
        if (savedPage !== null) {
            try {
                const parsed = JSON.parse(savedPage)
                if (typeof parsed === "number" && parsed > 0) {
                    setCurrentPage(parsed)
                }
            } catch {
                const numeric = Number(savedPage)
                if (!Number.isNaN(numeric) && numeric > 0) {
                    setCurrentPage(numeric)
                }
            }
        }

        const savedPageSize = localStorage.getItem("taskManagement.pageSize")
        if (savedPageSize !== null) {
            try {
                const parsedSize = JSON.parse(savedPageSize)
                if (typeof parsedSize === "number" && parsedSize > 0) {
                    setPageSize(parsedSize)
                }
            } catch {
                const numericSize = Number(savedPageSize)
                if (!Number.isNaN(numericSize) && numericSize > 0) {
                    setPageSize(numericSize)
                }
            }
        }

        setPaginationReady(true)
    }, [paginationReady, setCurrentPage, setPageSize])

    // Merge search results with workflow patients
    const taskData = useMemo(() => {
        if (debouncedSearchQuery.trim().length >= MIN_SEARCH_LENGTH) {
            return searchResults.map((result, index) => mapPatientToTask(result as unknown as Record<string, unknown>, index))
        }
        return patients
    }, [debouncedSearchQuery, searchResults, patients])

    // Pagination calculations - use server-side pagination for regular data, client-side for search
    const isSearching = debouncedSearchQuery.trim().length >= MIN_SEARCH_LENGTH
    const totalItems = isSearching ? taskData.length : totalCount
    const effectiveTotalPages = isSearching ? Math.max(1, Math.ceil(totalItems / pageSize)) : totalPages

    const pagedData = useMemo(() => {
        // For search results, use client-side pagination
        if (isSearching) {
            const start = (currentPage - 1) * pageSize
            return taskData.slice(start, start + pageSize)
        }
        // For regular data, server already paginated
        return taskData
    }, [taskData, currentPage, pageSize, isSearching])

    // Clamp page when data changes
    useEffect(() => {
        if (!defaultsInitialized || !paginationReady || loading) return
        if (effectiveTotalPages > 0 && currentPage > effectiveTotalPages) {
            setCurrentPage(Math.max(1, effectiveTotalPages))
        } else if (totalItems === 0 && currentPage !== 1) {
            setCurrentPage(1)
        }
    }, [totalItems, effectiveTotalPages, currentPage, loading, defaultsInitialized, paginationReady])

    // Handle workflow changes only (not tab changes)
    const previousDepartmentType = React.useRef(departmentType)
    useEffect(() => {
        if (!paginationReady) return
        // Only clear filters when workflow actually changes, not on initial mount
        if (previousDepartmentType.current !== departmentType) {
            setActiveStatusTab("")
            setActiveTaskCategory("")
            setActiveFilters({}) // Clear dynamic filters on workflow switch
            setDefaultsInitialized(false)
            setCurrentPage(1) // Reset to first page when workflow changes
            previousDepartmentType.current = departmentType
        }
    }, [departmentType, setActiveStatusTab, setActiveTaskCategory, setActiveFilters, setDefaultsInitialized, paginationReady])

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
        if (!paginationReady) return
        const workflowKey = departmentType.toLowerCase()
        const tabChanged = previousTab.current !== tab

        // Only clear filters when tab actually changes (not on every render)
        if (tabChanged) {
            setCurrentPage(1) // Reset to first page when tab changes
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
    }, [tab, departmentType, setActiveTaskCategory, setActiveStatusTab, setDefaultsInitialized, paginationReady])

    // Reset to page 1 when filters change (after defaults initialize)
    const previousFilters = React.useRef({
        status: activeStatusTab,
        category: activeTaskCategory,
        filters: activeFilters,
    })
    const hasInitializedFilters = React.useRef(false)
    useEffect(() => {
        if (!defaultsInitialized) {
            previousFilters.current = {
                status: activeStatusTab,
                category: activeTaskCategory,
                filters: activeFilters,
            }
            hasInitializedFilters.current = false
            return
        }

        if (!hasInitializedFilters.current) {
            previousFilters.current = {
                status: activeStatusTab,
                category: activeTaskCategory,
                filters: activeFilters,
            }
            hasInitializedFilters.current = true
            return
        }

        const { status, category, filters } = previousFilters.current
        const hasFilterChanged =
            status !== activeStatusTab ||
            category !== activeTaskCategory ||
            JSON.stringify(filters) !== JSON.stringify(activeFilters)

        if (hasFilterChanged) {
            setCurrentPage(1)
            previousFilters.current = {
                status: activeStatusTab,
                category: activeTaskCategory,
                filters: activeFilters,
            }
        }
    }, [activeStatusTab, activeTaskCategory, activeFilters, defaultsInitialized, paginationReady])

    return (
      <div className="min-h-screen flex bg-gray-50 overflow-hidden">
        <main className="flex-1 flex flex-col min-w-0 max-w-full overflow-hidden">
          {/* Mobile Header */}
          <TaskManagementMobileHeader
            departmentType={departmentType}
            tab={tab}
            searchOpen={searchOpen}
            searchQuery={searchQuery}
            filtersOpen={mobileFiltersOpen}
            showFilterToggle={false}
            onDepartmentTypeChange={setDepartmentType}
            onTabChange={setTab}
            onSearchOpenChange={handleSearchOpenChange}
            onSearchQueryChange={setSearchQuery}
            onFilterToggle={handleFilterToggle}
          />

          {/* Mobile Filters */}
          <div className="md:hidden">
            <TaskManagementFilters
              departmentType={departmentType}
              tab={tab}
              statusItems={
                tab === "patient"
                  ? statusItems
                  : activeTaskCategory
                  ? statusesForCategory
                  : []
              }
              categoryItems={categoryItems}
              activeStatusTab={activeStatusTab}
              activeTaskCategory={activeTaskCategory}
              onStatusSelect={setActiveStatusTab}
              onCategorySelect={setActiveTaskCategory}
            />
            {/* Mobile Dynamic Filters */}
            {Object.entries(currentWorkflowFilterConfig).length > 0 && (
              <div className="px-4 py-2 flex items-center gap-2 flex-wrap bg-muted/30 border-b border-border">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Filter className="h-3.5 w-3.5" />
                </div>
                {Object.entries(currentWorkflowFilterConfig).map(
                  ([key, values]) => (
                    <MultiSelect
                      key={key}
                      options={(values as string[]).map((v) => ({
                        label:
                          v.charAt(0).toUpperCase() +
                          v.slice(1).toLowerCase().replace(/_/g, " "),
                        value: v,
                      }))}
                      selected={activeFilters[key] || []}
                      onChange={(newValues) =>
                        handleFiltersChange({
                          ...activeFilters,
                          [key]: newValues,
                        })
                      }
                      placeholder={
                        key.charAt(0).toUpperCase() +
                        key.slice(1).replace(/_/g, " ")
                      }
                      className="w-[120px]"
                    />
                  )
                )}
                {Object.keys(activeFilters).some(
                  (key) => activeFilters[key].length > 0
                ) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveFilters({})}
                    className="text-xs h-8 px-2"
                  >
                    Clear
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Desktop Filter Bar (empty for now) */}
          <div className="hidden md:block sticky top-0 z-40 bg-background border-b border-border"></div>

          {/* Content */}
          <section className="px-4 flex-1 bg-gray-50 min-w-0 overflow-hidden pb-20 md:pb-0">
            <Suspense
              fallback={
                <Card>
                  <CardContent className="py-8 text-sm text-muted-foreground">
                    Loading tasks…
                  </CardContent>
                </Card>
              }
            >
              {error && (
                <Card className="mb-2">
                  <CardContent className="py-3 text-sm text-red-600">
                    {error}
                  </CardContent>
                </Card>
              )}
              {loading && (
                <Card className="mb-2">
                  <CardContent className="py-3 text-sm text-muted-foreground">
                    Loading patients…
                  </CardContent>
                </Card>
              )}

              {/* Mobile: Card View */}
              <div className="md:hidden grid grid-cols-1 gap-1 sm:gap-1.5 w-full min-w-0 overflow-hidden">
                {pagedData.map((task) => (
                  <TaskCard
                    key={task.id}
                    name={task.name}
                    badges={[{ text: task.riskLevel }, { text: task.status }]}
                    phone={task.phone}
                    tasks={`${task.taskCount} tasks`}
                    doctor={task.doctor}
                    date={task.lastVisit}
                    timeAgo=""
                    patientId={task.patientId}
                    is_verified={task.is_verified}
                    activeStatusTab={activeStatusTab}
                    agentWorkedStatus={task.agentWorkedStatus}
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
                  activeFilters={activeFilters}
                  onFiltersChange={handleFiltersChange}
                  secondaryRow={
                    <TaskManagementFilters
                      departmentType={departmentType}
                      tab={tab}
                      statusItems={
                        tab === "patient"
                          ? statusItems
                          : activeTaskCategory
                          ? statusesForCategory
                          : []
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
                totalPages={effectiveTotalPages}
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
    );
}
