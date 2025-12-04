"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  FileText,
  AlertCircle,
  CalendarIcon,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format, formatDistanceToNow, differenceInHours } from "date-fns";
import {
  getPrescriptions,
  type Prescription as APIPrescription,
} from "@/lib/services/prescription.service";
import { cn } from "@/lib/utils";
import { PrescriptionViewerModal } from "./prescription-viewer-modal";
import { toast } from "sonner";

interface Prescription {
  id: string;
  patientNumber: string;
  patientName: string;
  mobileNumber: string;
  status: "uploaded" | "processing" | "completed" | "failed";
  admissionAdvised: boolean;
  uploadedAt: string;
  uploadedDate: Date;
  thumbnailUrl: string;
  fileIds: string[];
  uploadedBy?: string;
}

// Helper function to convert string to title case
function toTitleCase(str: string): string {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// Helper function to convert UTC to IST
function convertToIST(utcDate: Date): Date {
  // IST is UTC + 5:30
  const istDate = new Date(utcDate.getTime() + 5.5 * 60 * 60 * 1000);
  return istDate;
}

// Helper function to format upload date
function formatUploadDate(utcDateString: string): string {
  // Parse the UTC date string from API
  const utcDate = new Date(utcDateString);
  const now = new Date();
  const hoursDiff = differenceInHours(now, utcDate);

  // If more than 24 hours, show the actual date in IST
  if (hoursDiff >= 24) {
    // Convert to IST for display
    const istDate = convertToIST(utcDate);
    return format(istDate, "MMM dd, yyyy • hh:mm a");
  }

  // Otherwise show relative time (e.g., "2 hours ago", "23 hours ago")
  // formatDistanceToNow works correctly with UTC timestamps
  return formatDistanceToNow(utcDate, { addSuffix: true });
}

// Helper function to transform API prescription data to component format
function transformPrescription(apiPrescription: APIPrescription): Prescription {
  // API returns UTC time, convert to IST for storage
  const createdDateUTC = new Date(apiPrescription.created_at);
  const createdDateIST = convertToIST(createdDateUTC);

  // Map API status to UI status
  const mapStatus = (
    apiStatus: string
  ): "uploaded" | "processing" | "completed" | "failed" => {
    switch (apiStatus.toLowerCase()) {
      case "uploaded":
        return "uploaded";
      case "processing":
        return "processing";
      case "completed":
        return "completed";
      case "failed":
        return "failed";
      default:
        return "uploaded";
    }
  };

  const uiStatus = mapStatus(apiPrescription.status || "uploaded");

  // Convert patient name to title case
  const rawName =
    apiPrescription.name ||
    (uiStatus === "processing" ? "Processing..." : "Unknown Patient");
  const patientName = toTitleCase(rawName);

  return {
    id: apiPrescription.id,
    patientNumber:
      apiPrescription.uhid ||
      apiPrescription.patient_number ||
      apiPrescription.patient_id ||
      "N/A",
    patientName: patientName,
    mobileNumber: apiPrescription.mobile || "",
    status: uiStatus,
    admissionAdvised: apiPrescription.admission_advised || false,
    uploadedAt: formatUploadDate(apiPrescription.created_at),
    uploadedDate: createdDateIST,
    thumbnailUrl: apiPrescription.files?.[0]?.file_url || "",
    fileIds:
      "file_ids" in apiPrescription
        ? (apiPrescription as APIPrescription & { file_ids?: string[] })
            .file_ids || []
        : [],
    uploadedBy:
      (apiPrescription as APIPrescription & { uploaded_by?: string })
        .uploaded_by || "Unknown",
  };
}

interface PrescriptionListProps {
  refreshTrigger?: number;
  onCountsUpdate?: (counts: {
    uploaded: number;
    processing: number;
    completed: number;
    total: number;
    pending_review: number;
  }) => void;
}

export function PrescriptionList({
  refreshTrigger,
  onCountsUpdate,
}: PrescriptionListProps) {
  const [dateFilter, setDateFilter] = useState<Date>();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] =
    useState<Prescription | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch prescriptions from API
  useEffect(() => {
    async function fetchPrescriptions() {
      try {
        setLoading(true);
        setError(null);
        // If a date is selected, pass it to the API in dd-MM-yyyy format as required by backend
        const formattedDate = dateFilter
          ? format(dateFilter, "dd-MM-yyyy")
          : undefined;

        // Calculate offset for pagination
        const offset = (currentPage - 1) * pageSize;

        const response = await getPrescriptions({
          date: formattedDate,
          limit: pageSize,
          offset: offset,
        });

        // console.log("[PrescriptionList] API Response:", response)
        // console.log("[PrescriptionList] Response data:", response.data)
        // console.log("[PrescriptionList] Prescriptions array:", response.data?.prescriptions)

        if (response.success && response.data?.prescriptions) {
          const transformed = response.data.prescriptions.map(
            transformPrescription
          );
          // console.log("[PrescriptionList] Transformed prescriptions:", transformed)
          setPrescriptions(transformed);

          // Update total items for pagination
          setTotalItems(response.data.total || 0);

          // Update counts if callback is provided
          if (onCountsUpdate && response.data.counts) {
            onCountsUpdate(response.data.counts);
          }
        } else {
          console.warn("[PrescriptionList] No prescriptions in response:", {
            success: response.success,
            hasData: !!response.data,
            hasPrescriptions: !!response.data?.prescriptions,
            prescriptionsLength: response.data?.prescriptions?.length,
          });
          setPrescriptions([]);
          setTotalItems(0);
        }
      } catch (err) {
        console.error("[PrescriptionList] Error fetching prescriptions:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load prescriptions"
        );
        setPrescriptions([]);
        setTotalItems(0);
      } finally {
        setLoading(false);
      }
    }

    fetchPrescriptions();
  }, [refreshTrigger, dateFilter, currentPage, pageSize]);

  // Since we're using server-side pagination, just use prescriptions directly
  // The server handles filtering and sorting
  const filteredAndSortedPrescriptions = prescriptions;

  // Calculate pagination info
  const totalPages = Math.ceil(totalItems / pageSize);
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  // Reset to page 1 when date filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [dateFilter]);

  // (Icons rendered via badges; dedicated icon function removed to avoid unused warnings)

  const getStatusBadge = (status: Prescription["status"]) => {
    const variants = {
      completed: "bg-green-50 text-green-700 border-green-200",
      processing: "bg-orange-50 text-orange-600 border-orange-200",
      uploaded: "bg-blue-50 text-[#2563eb] border-blue-200",
      failed: "bg-red-50 text-red-600 border-red-200",
    };

    return (
      <Badge variant="outline" className={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleViewPrescription = (prescription: Prescription) => {
    // console.log("[PrescriptionList] View prescription clicked:", {
    //   id: prescription.id,
    //   patientName: prescription.patientName,
    //   fileIds: prescription.fileIds,
    //   fileIdsLength: prescription.fileIds.length,
    // })

    if (prescription.fileIds.length === 0) {
      toast.error("No prescription images available");
      return;
    }
    setSelectedPrescription(prescription);
    setIsViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setIsViewerOpen(false);
    setSelectedPrescription(null);
  };

  return (
    <div className="px-4 lg:px-8 pb-4">
      <div className="flex items-center justify-between mb-3 lg:mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg lg:text-xl font-semibold text-gray-800">
            Recent Prescriptions
          </h2>
          <span className="text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
            {filteredAndSortedPrescriptions.length}
          </span>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={cn(
                "h-9 text-xs flex items-center gap-2 transition-all",
                dateFilter
                  ? "bg-[#103a6d] text-white hover:bg-[#0d2e54] border-[#103a6d]"
                  : "hover:bg-gray-50"
              )}
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="font-medium">
                {dateFilter
                  ? format(dateFilter, "MMM dd, yyyy")
                  : "Filter by Date"}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={dateFilter}
              onSelect={setDateFilter}
              disabled={(date) => date > new Date()}
              className="rounded-md"
            />
            {dateFilter && (
              <div className="p-3 border-t bg-gray-50">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDateFilter(undefined)}
                  className="w-full text-xs hover:bg-white"
                >
                  Clear Filter
                </Button>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#103a6d]"></div>
            <p className="text-sm text-gray-500">Loading prescriptions...</p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2 text-center">
            <AlertCircle className="w-8 h-8 text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && filteredAndSortedPrescriptions.length === 0 && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2 text-center">
            <FileText className="w-8 h-8 text-gray-400" />
            <p className="text-sm text-gray-500">
              {dateFilter
                ? "No prescriptions found for selected date"
                : "No prescriptions found"}
            </p>
          </div>
        </div>
      )}

      {!loading && !error && filteredAndSortedPrescriptions.length > 0 && (
        <>
          {/* Mobile: Card list */}
          <div className="md:hidden grid grid-cols-1 gap-3 lg:gap-4">
            {filteredAndSortedPrescriptions.map((p) => (
              <Card
                key={p.id}
                className={`p-3 lg:p-4 hover:shadow-md transition-shadow bg-white border-gray-200 ${
                  p.status === "processing"
                    ? "animate-pulse bg-orange-50/30"
                    : ""
                }`}
              >
                <div className="flex gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`font-semibold text-sm lg:text-base ${
                            p.status === "processing"
                              ? "text-gray-400"
                              : "text-gray-900"
                          }`}
                        >
                          {p.patientName}
                        </h3>
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs lg:text-sm text-gray-500">
                            {p.patientNumber}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusBadge(p.status)}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewPrescription(p)}
                          disabled={p.fileIds.length === 0}
                          className="h-7 px-2"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      {p.admissionAdvised && (
                        <div className="flex items-center gap-1 text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" />
                          <span>Admission Advised</span>
                        </div>
                      )}
                      <span className="text-xs text-gray-400">
                        {p.status === "processing"
                          ? `${p.uploadedAt} • ${format(
                              p.uploadedDate,
                              "MMM dd, yyyy • hh:mm a"
                            )}`
                          : p.uploadedAt}
                      </span>
                      <span className="text-xs text-gray-400">
                        Uploaded by {p.uploadedBy}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop: Table */}
          <div className="hidden md:block w-full overflow-auto border border-border rounded-lg bg-background">
            <table className="w-full text-sm table-fixed">
              <thead className="bg-muted/50 border-b border-border sticky top-0">
                <tr>
                  <th className="w-[80px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Id
                  </th>
                  <th className="w-[180px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Patient Name
                  </th>
                  <th className="w-[110px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Docstribe Id
                  </th>
                  <th className="w-[110px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Mobile
                  </th>
                  <th className="w-[90px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Status
                  </th>
                  <th className="w-[120px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Admission
                  </th>
                  <th className="w-[180px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Uploaded
                  </th>
                  <th className="w-[180px] px-2 py-3 text-left font-semibold text-xs tracking-wider border-r border-border">
                    Uploaded By
                  </th>
                  <th className="w-[80px] px-2 py-3 text-center font-semibold text-xs tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAndSortedPrescriptions.map((p, index) => (
                  <tr
                    key={p.id}
                    className={cn(
                      "hover:bg-muted/30 transition-colors",
                      index % 2 === 0 ? "bg-background" : "bg-muted/10"
                    )}
                  >
                    <td className="px-2 py-3 border-r border-border">
                      <span
                        className="inline-flex items-center px-2 py-1 rounded bg-primary/10 text-primary text-xs font-mono truncate"
                        title={p.id}
                      >
                        {p.id.slice(0, 8)}
                      </span>
                    </td>
                    <td className="px-2 py-3 border-r border-border">
                      <div
                        className="font-medium text-foreground truncate"
                        title={p.patientName}
                      >
                        {p.patientName}
                      </div>
                    </td>
                    <td className="px-2 py-3 border-r border-border whitespace-nowrap">
                      <span className="text-muted-foreground text-xs">
                        {p.patientNumber}
                      </span>
                    </td>
                    <td className="px-2 py-3 border-r border-border whitespace-nowrap">
                      <span className="text-xs font-mono text-muted-foreground">
                        {p.mobileNumber || "N/A"}
                      </span>
                    </td>
                    <td className="px-2 py-3 border-r border-border whitespace-nowrap">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="px-2 py-3 border-r border-border whitespace-nowrap">
                      {p.admissionAdvised ? (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border bg-orange-50 text-orange-600 border-orange-200">
                          Admission Advised
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap border-r border-border">
                      <span
                        className="text-muted-foreground font-medium text-xs"
                        title={format(p.uploadedDate, "MMM dd, yyyy • hh:mm a")}
                      >
                        {p.uploadedAt}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap border-r border-border">
                      <span className="text-muted-foreground font-medium text-xs">
                        {p.uploadedBy || "Unknown"}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <div className="flex justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewPrescription(p)}
                          disabled={p.fileIds.length === 0}
                          className="h-8 w-8 bg-[#13538a] text-white px-6"
                          title="View Prescription"
                        >
                          View
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Pagination Controls */}
      {!loading && !error && totalItems > 0 && (
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t pt-4">
          <div className="text-xs sm:text-sm text-gray-600">
            Showing {startItem}-{endItem} of {totalItems} prescriptions
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-700 px-3">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Prescription Viewer Modal */}
      {selectedPrescription && (
        <PrescriptionViewerModal
          isOpen={isViewerOpen}
          onClose={handleCloseViewer}
          patientId={selectedPrescription.patientNumber}
          fileIds={selectedPrescription.fileIds}
          patientName={selectedPrescription.patientName}
        />
      )}
    </div>
  );
}
