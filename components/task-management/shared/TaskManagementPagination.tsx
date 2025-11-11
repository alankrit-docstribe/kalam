"use client"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface TaskManagementPaginationProps {
    currentPage: number
    totalPages: number
    pageSize: number
    totalItems: number
    searchQuery: string
    onPageChange: (page: number) => void
    onPageSizeChange: (size: number) => void
}

export default function TaskManagementPagination(props: TaskManagementPaginationProps) {
    const {
        currentPage,
        totalPages,
        pageSize,
        totalItems,
        searchQuery,
        onPageChange,
        onPageSizeChange
    } = props

    return (
        <div className="mt-3 flex items-center justify-between mx-8 md:gap-4">
            <div className="flex items-center gap-2">
                <div className="text-xs md:text-sm text-muted-foreground">
                    {totalItems > 0
                        ? `Showing ${(currentPage - 1) * pageSize + 1} - ${Math.min(currentPage * pageSize, totalItems)} of ${totalItems}`
                        : "No records"}
                </div>
                {searchQuery.trim().length >= 2 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                        </svg>
                        Search: &quot;{searchQuery}&quot;
                    </span>
                )}
            </div>
            <div className="flex items-center gap-2">
                <div className="hidden md:flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Rows per page</span>
                    <Select
                        value={String(pageSize)}
                        onValueChange={(v) => {
                            onPageSizeChange(parseInt(v, 10))
                            onPageChange(1)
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
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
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
                        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                        aria-label="Next page"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    )
}
