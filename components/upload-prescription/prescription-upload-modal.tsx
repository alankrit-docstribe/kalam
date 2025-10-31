"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Camera, Upload, X, Loader2, CheckCircle2, AlertCircle, FileText } from "lucide-react"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer"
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
  onUploadSuccess?: () => void
}

export function PrescriptionUploadModal({
  isOpen,
  onClose,
  selectedFiles = [],
  onUploadSuccess,
}: PrescriptionUploadModalProps) {
  const [admissionAdvised, setAdmissionAdvised] = useState<string>("no")
  const [patientNumber, setPatientNumber] = useState("")
  const [attachedFiles, setAttachedFiles] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error" | null
    message: string
  }>({ type: null, message: "" })

  useEffect(() => {
    if (selectedFiles.length > 0) {
      setAttachedFiles(selectedFiles)
    }
  }, [selectedFiles])

  useEffect(() => {
    if (!isOpen) {
      setUploadStatus({ type: null, message: "" })
    }
  }, [isOpen])

  const handleDrawerOpenChange = (open: boolean) => {
    if (!open) {
      onClose()
    }
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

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
        message: "Please enter a mobile number",
      })
      return
    }

    if (patientNumber.length !== 10) {
      setUploadStatus({
        type: "error",
        message: "Mobile number must be exactly 10 digits",
      })
      return
    }

    setIsSubmitting(true)
    setUploadStatus({ type: null, message: "" })

    try {
      await uploadPrescription(attachedFiles, admissionAdvised === "yes", patientNumber)

      setUploadStatus({
        type: "success",
        message: "Prescription uploaded successfully!",
      })

      setAttachedFiles([])
      setPatientNumber("")
      setAdmissionAdvised("no")

      onUploadSuccess?.()

      setTimeout(() => {
        setUploadStatus({ type: null, message: "" })
        onClose()
      }, 1500)
    } catch (error) {
      setUploadStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Failed to upload prescription. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Drawer open={isOpen} onOpenChange={handleDrawerOpenChange} direction="right">
      <DrawerContent className="data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right">
        <div className="flex h-full flex-col bg-white">
          <DrawerHeader className="flex flex-row items-start justify-between border-b border-gray-100 pb-4">
            <div>
              <DrawerTitle className="text-xl font-bold text-gray-900">Upload Prescription</DrawerTitle>
              <p className="text-sm text-gray-500 mt-1">
                Add new prescription images and capture patient details quickly.
              </p>
            </div>
            <DrawerClose asChild>
              <Button type="button" variant="ghost" className="h-9 w-9 rounded-full text-gray-500">
                <X className="w-5 h-5" />
              </Button>
            </DrawerClose>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-6 pb-8 pt-4 space-y-4">
            <div className="border border-blue-100 bg-blue-50 text-blue-800 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm">Upload Guidelines</h4>
                <p className="text-sm text-blue-700 mt-1">
                  Ensure images are clear and include patient identifiers. Allowed formats: JPG, PNG, PDF.
                </p>
              </div>
            </div>

            {uploadStatus.type === "success" && (
              <div className="border border-green-200 bg-green-50 text-green-800 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Upload Successful</h4>
                  <p className="text-sm text-green-700 mt-1">{uploadStatus.message}</p>
                </div>
              </div>
            )}

            {uploadStatus.type === "error" && (
              <div className="border border-red-200 bg-red-50 text-red-800 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Upload Failed</h4>
                  <p className="text-sm text-red-700 mt-1">{uploadStatus.message}</p>
                </div>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-3">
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

              {attachedFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">Attached Files ({attachedFiles.length})</Label>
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
                        <div
                          key={index}
                          className="relative group flex items-center justify-center border border-gray-200 rounded-lg overflow-hidden h-20 bg-white"
                        >
                          {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex items-center justify-center w-full h-full text-gray-600 px-2">
                              <FileText className="w-5 h-5 mr-2" />
                              <span className="text-xs truncate">{file.name}</span>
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

              <div className="space-y-3">
                <Label className="text-base font-medium">
                  Admission Advised <span className="text-red-500">*</span>
                </Label>
                <RadioGroup value={admissionAdvised} onValueChange={setAdmissionAdvised}>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                      <RadioGroupItem value="yes" id="advised-yes" />
                      <Label htmlFor="advised-yes" className="cursor-pointer flex-1">
                        Yes
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-50">
                      <RadioGroupItem value="no" id="advised-no" />
                      <Label htmlFor="advised-no" className="cursor-pointer flex-1">
                        No
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label htmlFor="patientNumber" className="text-base font-medium">
                  Patient Mobile Number <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="patientNumber"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={patientNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "")
                    if (value.length <= 10) {
                      setPatientNumber(value)
                    }
                  }}
                  className="border-gray-300"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                />
                {patientNumber && patientNumber.length !== 10 && (
                  <p className="text-sm text-red-500">Mobile number must be exactly 10 digits</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] h-12 disabled:opacity-50 disabled:cursor-not-allowed"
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
            </form>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
