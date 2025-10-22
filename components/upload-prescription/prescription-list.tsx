"use client"

import { useState, useMemo, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { FileText, Clock, CheckCircle2, AlertCircle, Phone, CalendarIcon } from "lucide-react"
import { format, formatDistanceToNow } from "date-fns"
import { getPrescriptions, type Prescription as APIPrescription } from "@/lib/services/prescription.service"

interface Prescription {
  id: string
  patientNumber: string
  patientName: string
  mobileNumber: string
  status: "scanned" | "processing" | "completed"
  admissionAdvised: boolean
  uploadedAt: string
  uploadedDate: Date
  thumbnailUrl: string
}

// Helper function to transform API prescription data to component format
function transformPrescription(apiPrescription: APIPrescription): Prescription {
  const createdDate = new Date(apiPrescription.created_at)

  // Map API status to UI status
  const mapStatus = (apiStatus: string): "scanned" | "processing" | "completed" => {
    switch (apiStatus.toLowerCase()) {
      case "uploaded":
        return "scanned"
      case "processing":
        return "processing"
      case "completed":
        return "completed"
      default:
        return "scanned"
    }
  }

  const uiStatus = mapStatus(apiPrescription.status || "uploaded")

  return {
    id: apiPrescription.id,
    patientNumber: apiPrescription.uhid || apiPrescription.patient_number || apiPrescription.patient_id || "N/A",
    patientName: apiPrescription.name || (uiStatus === "processing" ? "Processing..." : "Unknown Patient"),
    mobileNumber: apiPrescription.mobile || "",
    status: uiStatus,
    admissionAdvised: apiPrescription.admission_advised || false,
    uploadedAt: formatDistanceToNow(createdDate, { addSuffix: true }),
    uploadedDate: createdDate,
    thumbnailUrl: apiPrescription.files?.[0]?.file_url || "",
  }
}

interface PrescriptionListProps {
  refreshTrigger?: number
}

export function PrescriptionList({ refreshTrigger }: PrescriptionListProps) {
  const [dateFilter, setDateFilter] = useState<Date>()
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch prescriptions from API
  useEffect(() => {
    async function fetchPrescriptions() {
      try {
        setLoading(true)
        setError(null)
        const response = await getPrescriptions()

        console.log("[PrescriptionList] API Response:", response)
        console.log("[PrescriptionList] Response data:", response.data)
        console.log("[PrescriptionList] Prescriptions array:", response.data?.prescriptions)

        if (response.success && response.data?.prescriptions) {
          const transformed = response.data.prescriptions.map(transformPrescription)
          console.log("[PrescriptionList] Transformed prescriptions:", transformed)
          setPrescriptions(transformed)
        } else {
          console.warn("[PrescriptionList] No prescriptions in response:", {
            success: response.success,
            hasData: !!response.data,
            hasPrescriptions: !!response.data?.prescriptions,
            prescriptionsLength: response.data?.prescriptions?.length,
          })
          setError("No prescriptions available")
        }
      } catch (err) {
        console.error("[PrescriptionList] Error fetching prescriptions:", err)
        setError(err instanceof Error ? err.message : "Failed to load prescriptions")
      } finally {
        setLoading(false)
      }
    }

    fetchPrescriptions()
  }, [refreshTrigger])

  // Filter and sort prescriptions
  const filteredAndSortedPrescriptions = useMemo(() => {
    let filtered = prescriptions

    // Filter by date if selected
    if (dateFilter) {
      filtered = filtered.filter((prescription) => {
        const prescriptionDate = new Date(prescription.uploadedDate)
        return (
          prescriptionDate.getDate() === dateFilter.getDate() &&
          prescriptionDate.getMonth() === dateFilter.getMonth() &&
          prescriptionDate.getFullYear() === dateFilter.getFullYear()
        )
      })
    }

    // Sort by latest date (most recent first)
    return filtered.sort((a, b) => b.uploadedDate.getTime() - a.uploadedDate.getTime())
  }, [dateFilter, prescriptions])

  const getStatusIcon = (status: Prescription["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-4 h-4 text-green-600" />
      case "processing":
        return <Clock className="w-4 h-4 text-orange-600" />
      case "scanned":
        return <FileText className="w-4 h-4 text-[#2563eb]" />
    }
  }

  const getStatusBadge = (status: Prescription["status"]) => {
    const variants = {
      completed: "bg-green-50 text-green-700 border-green-200",
      processing: "bg-orange-50 text-orange-600 border-orange-200",
      scanned: "bg-blue-50 text-[#2563eb] border-blue-200",
    }

    return (
      <Badge variant="outline" className={variants[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <div className="px-4 lg:px-8 pb-4">
      <div className="flex items-center justify-between mb-3 lg:mb-6">
        <h2 className="text-lg lg:text-xl font-semibold text-gray-800">Recent Prescriptions</h2>
        <div className="flex items-center gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className={`h-8 text-xs ${dateFilter ? "bg-[#103a6d] text-white hover:bg-[#2d4a6f] hover:text-white" : ""}`}
              >
                <CalendarIcon className="w-3 h-3 mr-1.5" />
                {dateFilter ? format(dateFilter, "MMM dd") : "Filter Date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar mode="single" selected={dateFilter} onSelect={setDateFilter} />
              {dateFilter && (
                <div className="p-2 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDateFilter(undefined)}
                    className="w-full text-xs"
                  >
                    Clear Filter
                  </Button>
                </div>
              )}
            </PopoverContent>
          </Popover>
          <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {filteredAndSortedPrescriptions.length}
          </span>
        </div>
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
              {dateFilter ? "No prescriptions found for selected date" : "No prescriptions found"}
            </p>
          </div>
        </div>
      )}

      {!loading && !error && filteredAndSortedPrescriptions.length > 0 && (
        <div className="grid grid-cols-1 gap-3 lg:gap-4">
          {filteredAndSortedPrescriptions.map((prescription) => (
          <Card key={prescription.id} className={`p-3 lg:p-4 hover:shadow-md transition-shadow bg-white border-gray-200 ${prescription.status === 'processing' ? 'animate-pulse bg-orange-50/30' : ''}`}>
            <div className="flex gap-3">
              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold text-sm lg:text-base ${prescription.status === 'processing' ? 'text-gray-400' : 'text-gray-900'}`}>
                      {prescription.patientName}
                    </h3>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs lg:text-sm text-gray-500">{prescription.patientNumber}</p>
                      {prescription.mobileNumber && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-gray-400" />
                          <p className="text-xs lg:text-sm text-gray-500">{prescription.mobileNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>
                  {getStatusBadge(prescription.status)}
                </div>

                <div className="flex items-center gap-3 mt-2">
                  {prescription.admissionAdvised && (
                    <div className="flex items-center gap-1 text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">
                      <AlertCircle className="w-3 h-3" />
                      <span>Admission Advised</span>
                    </div>
                  )}
                  <span className="text-xs text-gray-400">
                    {prescription.status === 'processing'
                      ? `${prescription.uploadedAt} • ${format(prescription.uploadedDate, 'MMM dd, yyyy • hh:mm a')}`
                      : prescription.uploadedAt
                    }
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
        </div>
      )}
    </div>
  )
}
