"use client"

import { useState, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { FileText, Clock, CheckCircle2, AlertCircle, Phone, CalendarIcon } from "lucide-react"
import { format } from "date-fns"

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

// Mock data - replace with real data from your backend
const mockPrescriptions: Prescription[] = [
  {
    id: "0",
    patientNumber: "P12351",
    patientName: "Processing...",
    mobileNumber: "",
    status: "processing",
    admissionAdvised: false,
    uploadedAt: "Just now",
    uploadedDate: new Date(),
    thumbnailUrl: "",
  },
  {
    id: "1",
    patientNumber: "P12345",
    patientName: "John Doe",
    mobileNumber: "9876543210",
    status: "completed",
    admissionAdvised: true,
    uploadedAt: "2 hours ago",
    uploadedDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
    thumbnailUrl: "/medical-prescription-document.jpg",
  },
  {
    id: "2",
    patientNumber: "P12346",
    patientName: "Jane Smith",
    mobileNumber: "9876543211",
    status: "scanned",
    admissionAdvised: false,
    uploadedAt: "4 hours ago",
    uploadedDate: new Date(Date.now() - 4 * 60 * 60 * 1000),
    thumbnailUrl: "/medical-prescription-paper.jpg",
  },
  {
    id: "3",
    patientNumber: "P12347",
    patientName: "Robert Johnson",
    mobileNumber: "9876543212",
    status: "completed",
    admissionAdvised: true,
    uploadedAt: "1 day ago",
    uploadedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    thumbnailUrl: "/prescription-form.png",
  },
  {
    id: "4",
    patientNumber: "P12348",
    patientName: "Emily Davis",
    mobileNumber: "9876543213",
    status: "scanned",
    admissionAdvised: false,
    uploadedAt: "1 day ago",
    uploadedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    thumbnailUrl: "/medical-document.png",
  },
  {
    id: "5",
    patientNumber: "P12349",
    patientName: "Michael Wilson",
    mobileNumber: "9876543214",
    status: "completed",
    admissionAdvised: true,
    uploadedAt: "2 days ago",
    uploadedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    thumbnailUrl: "/prescription-scan.jpg",
  },
  {
    id: "6",
    patientNumber: "P12350",
    patientName: "Sarah Brown",
    mobileNumber: "9876543215",
    status: "completed",
    admissionAdvised: false,
    uploadedAt: "2 days ago",
    uploadedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    thumbnailUrl: "/medical-prescription.png",
  },
]

export function PrescriptionList() {
  const [dateFilter, setDateFilter] = useState<Date>()

  // Filter and sort prescriptions
  const filteredAndSortedPrescriptions = useMemo(() => {
    let filtered = mockPrescriptions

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
  }, [dateFilter])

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
              <Calendar mode="single" selected={dateFilter} onSelect={setDateFilter} initialFocus />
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
    </div>
  )
}
