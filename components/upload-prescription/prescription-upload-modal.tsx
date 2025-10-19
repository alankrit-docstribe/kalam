"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Camera, Upload, X, Loader2, CheckCircle2, AlertCircle, FileText } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { uploadPrescription } from "@/lib/services/prescription.service"
import cfg from "@/lib/services/prescriptionconfig.json" assert { type: "json" }

interface PrescriptionUploadModalProps {
  isOpen: boolean
  onClose: () => void
  selectedFiles?: File[]
}

export function PrescriptionUploadModal({ isOpen, onClose, selectedFiles = [] }: PrescriptionUploadModalProps) {
  const [admissionAdvised, setAdmissionAdvised] = useState<string>("no")
  const [patientNumber, setPatientNumber] = useState("")
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error" | null
    message: string
  }>({ type: null, message: "" })

  // Update attached files when selectedFiles prop changes
  useEffect(() => {
    if (selectedFiles.length > 0) {
      setAttachedFiles(selectedFiles)
    }
  }, [selectedFiles])

  // Reset status when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUploadStatus({ type: null, message: "" })
    }
  }, [isOpen])

  const handleCameraClick = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = cfg.allowedFileTypes?.join(",") || "image/*,application/pdf"
    input.capture = "environment"
    input.multiple = true
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || [])
      if (files.length > 0) {
        setAttachedFiles((prev) => [...prev, ...files])
      }
    }
    input.click()
  }

  const handleUploadClick = () => {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = cfg.allowedFileTypes?.join(",") || "image/*,application/pdf"
    input.multiple = true
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || [])
      if (files.length > 0) {
        setAttachedFiles((prev) => [...prev, ...files])
      }
    }
    input.click()
  }

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const clearAllFiles = () => {
    setAttachedFiles([])
  }

  const handleSubmit = async (e: React.FormEvent, addNew: boolean = false) => {
    e.preventDefault()

    // Validation
    if (attachedFiles.length === 0) {
      setUploadStatus({
        type: "error",
        message: "Please upload at least one prescription image",
      })
      return
    }

    if (!patientNumber.trim()) {
      setUploadStatus({
        type: "error",
        message: "Please enter a patient number",
      })
      return
    }

    setIsSubmitting(true)
    setUploadStatus({ type: null, message: "" })

    try {
      // Call the API to upload prescription
      await uploadPrescription(
        attachedFiles,
        admissionAdvised === "yes",
        patientNumber
      )

      // Show success message
      setUploadStatus({
        type: "success",
        message: "Prescription uploaded successfully!",
      })

      // Reset form after a short delay to show success message
      setTimeout(() => {
        if (addNew) {
          // Reset form but keep modal open
          setAdmissionAdvised("no")
          setPatientNumber("")
          setAttachedFiles([])
          setUploadStatus({ type: null, message: "" })

          // Automatically open camera after a brief delay
          setTimeout(() => {
            handleCameraClick()
          }, 300)
        } else {
          // Close modal
          onClose()
          // Reset form state
          setAdmissionAdvised("no")
          setPatientNumber("")
          setAttachedFiles([])
          setUploadStatus({ type: null, message: "" })
        }
      }, 1500)
    } catch (error) {
      // Handle upload error
      const errorMessage =
        error instanceof Error ? error.message : "Failed to upload prescription. Please try again."

      setUploadStatus({
        type: "error",
        message: errorMessage,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Upload Prescription</DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
          {/* Status Message */}
          {uploadStatus.type && (
            <div
              className={`flex items-center gap-2 p-3 rounded-lg ${uploadStatus.type === "success"
                ? "bg-green-50 text-green-800 border border-green-200"
                : "bg-red-50 text-red-800 border border-red-200"
                }`}
            >
              {uploadStatus.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
              )}
              <p className="text-sm font-medium">{uploadStatus.message}</p>
            </div>
          )}

          {/* Add More Images Buttons */}
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleCameraClick}
              className="flex-1 bg-[#103a6d] hover:bg-[#2d4a6f] h-10"
            >
              <Camera className="w-4 h-4 mr-2" />
              Camera
            </Button>
            <Button
              type="button"
              onClick={handleUploadClick}
              className="flex-1 bg-[#103a6d] hover:bg-[#2d4a6f] h-10"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
          </div>

          {/* Attached Files Preview */}
          {attachedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Attached Images ({attachedFiles.length})</Label>
                <Button
                  type="button"
                  onClick={clearAllFiles}
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Clear All
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {attachedFiles.map((file, index) => {
                  const isImage = file.type.startsWith("image/")
                  const url = isImage ? URL.createObjectURL(file) : undefined
                  return (
                    <div key={index} className="relative group flex items-center justify-center border border-gray-200 rounded-lg overflow-hidden h-20 bg-white">
                      {isImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex items-center justify-center w-full h-full text-gray-600">
                          <FileText className="w-6 h-6 mr-2" />
                          <span className="text-xs truncate px-2">{file.name}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Remove file"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Admission Advised */}
          <div className="space-y-3">
            <Label className="text-base font-medium">
              Admission Advised <span className="text-red-500">*</span>
            </Label>
            <RadioGroup value={admissionAdvised} onValueChange={setAdmissionAdvised}>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="yes" id="yes" />
                  <Label htmlFor="yes" className="cursor-pointer flex-1">
                    Yes
                  </Label>
                </div>
                <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value="no" id="no" />
                  <Label htmlFor="no" className="cursor-pointer flex-1">
                    No
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Patient Number */}
          <div className="space-y-2">
            <Label htmlFor="patientNumber" className="text-base font-medium">
              Patient Number <span className="text-red-500">*</span>
            </Label>
            <Input
              id="patientNumber"
              placeholder="Enter patient number"
              value={patientNumber}
              onChange={(e) => setPatientNumber(e.target.value)}
              className="border-gray-300"
              required
            />
          </div>
          {/* Submit Buttons */}
          <div className="flex gap-2">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] h-12 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Submit"
              )}
            </Button>
            <Button
              type="button"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => handleSubmit(e as unknown as React.FormEvent, true)}
              disabled={isSubmitting}
              className="flex-1 bg-[#059669] hover:bg-[#047857] h-12 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Submit & Add New"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
