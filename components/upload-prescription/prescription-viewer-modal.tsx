"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, RotateCw, ChevronLeft, ChevronRight, Loader2, FileText } from "lucide-react"
import { getPrescriptionImageUrls } from "@/lib/services/prescription.service"
import { ImageWithFallback } from "@/components/figma/ImageWithFallback"
import { toast } from "sonner"

interface PrescriptionViewerModalProps {
  isOpen: boolean
  onClose: () => void
  patientId: string
  fileIds: string[]
  patientName?: string
}

interface FileItem {
  url: string
  type: "image" | "pdf"
}

export function PrescriptionViewerModal({
  isOpen,
  onClose,
  patientId,
  fileIds,
  patientName,
}: PrescriptionViewerModalProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentFileIndex, setCurrentFileIndex] = useState(0)
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)

  // Fetch file URLs when modal opens
  useEffect(() => {
    if (isOpen && fileIds.length > 0) {
      fetchFileUrls()
    }
  }, [isOpen, fileIds, patientId])

  // Reset zoom and rotation when changing files
  useEffect(() => {
    setZoom(100)
    setRotation(0)
  }, [currentFileIndex])

  const fetchFileUrls = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await getPrescriptionImageUrls(patientId, fileIds)

      if (response.success && response.data?.files) {
        const fileItems: FileItem[] = response.data.files
          .filter(file => !file.error && file.url)
          .map(file => {
            // Determine file type from URL or content type
            const url = file.url.toLowerCase()
            const isPdf = url.includes('.pdf') || url.includes('application/pdf')

            return {
              url: file.url,
              type: isPdf ? "pdf" : "image"
            }
          })

        if (fileItems.length === 0) {
          setError("No valid prescription files found")
        } else {
          setFiles(fileItems)
          setCurrentFileIndex(0)
        }
      } else {
        setError("Failed to load prescription files")
      }
    } catch (err) {
      console.error("Error fetching prescription files:", err)
      setError(err instanceof Error ? err.message : "Failed to load files")
      toast.error("Failed to load prescription files")
    } finally {
      setLoading(false)
    }
  }

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 50))
  const handleRotate = () => setRotation(prev => (prev + 90) % 360)
  const handlePrevious = () => {
    if (currentFileIndex > 0) {
      setCurrentFileIndex(prev => prev - 1)
    }
  }
  const handleNext = () => {
    if (currentFileIndex < files.length - 1) {
      setCurrentFileIndex(prev => prev + 1)
    }
  }

  const handleReset = () => {
    setZoom(100)
    setRotation(0)
  }

  const currentFile = files[currentFileIndex]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 flex flex-col">
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold">
                Prescription Files
              </DialogTitle>
              {patientName && (
                <p className="text-sm text-gray-500 mt-1">{patientName}</p>
              )}
            </div>

          </div>
        </DialogHeader>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-[#103a6d]" />
                <p className="text-sm text-gray-500">Loading prescription files...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-red-600 font-medium">{error}</p>
                <Button
                  onClick={fetchFileUrls}
                  variant="outline"
                  size="sm"
                  className="mt-4"
                >
                  Try Again
                </Button>
              </div>
            </div>
          ) : files.length > 0 ? (
            <>
              {/* Toolbar */}
              <div className="px-6 py-3 border-b bg-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {currentFile?.type === "image" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleZoomOut}
                        disabled={zoom <= 50}
                      >
                        <ZoomOut className="h-4 w-4" />
                      </Button>
                      <span className="text-sm font-medium min-w-[60px] text-center">
                        {zoom}%
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleZoomIn}
                        disabled={zoom >= 200}
                      >
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRotate}
                        className="ml-2"
                      >
                        <RotateCw className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleReset}
                        className="ml-2"
                      >
                        Reset
                      </Button>
                    </>
                  )}
                  {currentFile?.type === "pdf" && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="h-4 w-4" />
                      <span>PDF Document</span>
                    </div>
                  )}
                </div>

                {files.length > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePrevious}
                      disabled={currentFileIndex === 0}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-sm font-medium min-w-[80px] text-center">
                      {currentFileIndex + 1} / {files.length}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleNext}
                      disabled={currentFileIndex === files.length - 1}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* File Display */}
              <div className="flex-1 overflow-auto bg-gray-100 p-4 flex items-center justify-center relative">
                {currentFile?.type === "image" ? (
                  <div
                    className="transition-transform duration-200"
                    style={{
                      transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                    }}
                  >
                    <ImageWithFallback
                      src={currentFile.url}
                      alt={`Prescription ${currentFileIndex + 1}`}
                      className="max-w-full h-auto rounded-lg shadow-lg bg-white"
                      width={800}
                      height={1000}
                    />
                  </div>
                ) : currentFile?.type === "pdf" ? (
                  <iframe
                    src={currentFile.url}
                    className="w-full h-full rounded-lg shadow-lg bg-white"
                    title={`Prescription PDF ${currentFileIndex + 1}`}
                  />
                ) : null}

                {/* Navigation Arrows Overlay (only show if multiple files) */}
                {files.length > 1 && (
                  <>
                    {currentFileIndex > 0 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handlePrevious}
                        className="absolute left-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/90 hover:bg-white shadow-lg"
                      >
                        <ChevronLeft className="h-6 w-6" />
                      </Button>
                    )}
                    {currentFileIndex < files.length - 1 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleNext}
                        className="absolute right-8 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/90 hover:bg-white shadow-lg"
                      >
                        <ChevronRight className="h-6 w-6" />
                      </Button>
                    )}
                  </>
                )}
              </div>

              {/* Thumbnail Strip (for multiple files) */}
              {files.length > 1 && (
                <div className="border-t bg-white px-6 py-3">
                  <div className="flex gap-2 overflow-x-auto">
                    {files.map((file, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentFileIndex(index)}
                        className={`flex-shrink-0 w-20 h-20 rounded-lg border-2 transition-all overflow-hidden ${index === currentFileIndex
                          ? "border-[#103a6d] ring-2 ring-[#103a6d]/20"
                          : "border-gray-300 hover:border-gray-400"
                          }`}
                      >
                        {file.type === "image" ? (
                          <img
                            src={file.url}
                            alt={`Thumbnail ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <FileText className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500">No prescription files available</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
