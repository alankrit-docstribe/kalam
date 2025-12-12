"use client";

import type React from "react";

import { useState, useEffect, useMemo } from "react";
import {
  Camera,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileText,
} from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/lib/context/auth-context";
import { uploadPrescription } from "@/lib/services/prescription.service";
import type { WorkflowFormField } from "@/lib/types/auth.types";
import { cn } from "@/lib/utils";
import { isImageBlurry } from "@/lib/utils/image-processing";
import cfg from "@/lib/services/prescriptionconfig.json" assert { type: "json" };
import { toast } from "sonner";

const FIELD_ACRONYMS = new Set([
  "ID",
  "UHID",
  "IPD",
  "OPD",
  "ICU",
  "MRI",
  "CT",
  "ECG",
  "EEG",
  "BP",
  "HR",
  "SPO2",
  "DOB",
]);

interface PrescriptionUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedFiles?: File[];
  onUploadSuccess?: () => void;
}

export function PrescriptionUploadModal({
  isOpen,
  onClose,
  selectedFiles = [],
  onUploadSuccess,
}: PrescriptionUploadModalProps) {
  const { user } = useAuth();

  // Debug: Log user object to see what workflows we have
  // console.log("[Upload Modal] user object:", user);
  // console.log("[Upload Modal] user.workflows:", user?.workflows);

  const fallbackFields = useMemo<WorkflowFormField[]>(
    () => [
      {
        field_name: "Patient Mobile Number",
        field_type: "text",
        field_key: "mobile",
        field_options: [],
      },
    ],
    []
  );
  const dynamicFields = user?.upload_form_fields?.form_fields ?? [];
  const rawWorkflows = user?.workflows ?? [];

  // console.log("[Upload Modal] rawWorkflows:", rawWorkflows);
  // console.log("[Upload Modal] rawWorkflows length:", rawWorkflows.length);
  // console.log(
  //   "[Upload Modal] rawWorkflows details:",
  //   JSON.stringify(rawWorkflows, null, 2)
  // );

  const uploadWorkflows = useMemo(() => {
    // console.log(
    //   "[Upload Modal] Looking for UPLOAD workflows in:",
    //   rawWorkflows.map((w) => ({
    //     name: w.workflow_name,
    //     entity_type: w.workflow_entity_type,
    //     code: w.workflow_code,
    //   }))
    // );
    return rawWorkflows.filter(
      (workflow) => workflow.workflow_entity_type?.toUpperCase() === "UPLOAD"
    );
  }, [rawWorkflows]);

  const uploadWorkflow = useMemo(() => {
    return rawWorkflows.find(
      (workflow) => workflow.workflow_entity_type?.toUpperCase() === "UPLOAD"
    );
  }, [rawWorkflows]);
  const patientWorkflow = useMemo(() => {
    // console.log(
    //   "[Upload Modal] Looking for PATIENT workflow in:",
    //   rawWorkflows.map((w) => ({
    //     name: w.workflow_name,
    //     entity_type: w.workflow_entity_type,
    //     code: w.workflow_code,
    //   }))
    // );
    return rawWorkflows.find(
      (workflow) => workflow.workflow_entity_type?.toUpperCase() === "PATIENT"
    );
  }, [rawWorkflows]);
  const formSchema = useMemo<WorkflowFormField[]>(() => {
    return dynamicFields.length > 0 ? dynamicFields : fallbackFields;
  }, [dynamicFields, fallbackFields]);
  const schemaSignature = useMemo(
    () =>
      JSON.stringify(
        formSchema.map(({ field_key, field_type, field_options, required }) => ({
          field_key,
          field_type,
          field_options: field_options ?? [],
          required,
        }))
      ),
    [formSchema]
  );
  const initialFormValues = useMemo(() => {
    const initial: Record<string, string> = {};
    formSchema.forEach((field) => {
      if (
        field.field_type === "select" &&
        field.field_options?.length
      ) {
        initial[field.field_key] = field.field_options[0] ?? "";
      } else {
        initial[field.field_key] = "";
      }
    });
    return initial;
  }, [schemaSignature]);
  const [formValues, setFormValues] =
    useState<Record<string, string>>(initialFormValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [selectedWorkflowCode, setSelectedWorkflowCode] = useState<string>("");
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  useEffect(() => {
    if (selectedFiles.length > 0) {
      setAttachedFiles(selectedFiles);
    } else if (!isOpen) {
      setAttachedFiles([]);
    }
  }, [selectedFiles, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setUploadStatus({ type: null, message: "" });
      setFieldErrors({});
      setFormValues(initialFormValues);
    } else {
      setAttachedFiles([]);
    }
  }, [isOpen, initialFormValues]);

  useEffect(() => {
    if (isOpen && uploadWorkflows.length > 0) {
      setSelectedWorkflowCode((prev) => {
        if (prev) return prev;
        return uploadWorkflows[0].workflow_code || "";
      });
    }
  }, [isOpen, uploadWorkflows]);

  const handleDrawerOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const processFiles = async (files: File[]) => {
    const validFiles: File[] = [];
    const blurryFiles: string[] = [];
    const processingToast = toast.loading("Checking image quality...", {
      description: "This may take a moment for the first image",
    });

    try {
      for (const file of files) {
        if (file.type.startsWith("image/")) {
          try {
            console.log(`[Upload Modal] Starting blur check for: ${file.name}`);
            const { isBlurry, score } = await isImageBlurry(file);
            console.log(`[Upload Modal] Blur result - File: ${file.name}, Score: ${score.toFixed(2)}, IsBlurry: ${isBlurry}`);

            if (isBlurry) {
              console.log(`[Upload Modal] REJECTED: ${file.name} - Image is too blurry (score: ${score.toFixed(2)})`);
              blurryFiles.push(file.name);
            } else {
              console.log(`[Upload Modal] ACCEPTED: ${file.name} - Image quality is good (score: ${score.toFixed(2)})`);
              validFiles.push(file);
            }
          } catch (e) {
            console.error("[Upload Modal] Error checking blur for", file.name, e);
            // If blur check fails, allow the file through
            console.log(`[Upload Modal] ACCEPTED: ${file.name} - Blur check failed, allowing upload`);
            validFiles.push(file);
          }
        } else {
          // Non-image files (like PDFs) are always allowed
          validFiles.push(file);
        }
      }
    } finally {
      toast.dismiss(processingToast);
    }

    if (blurryFiles.length > 0) {
      const message = blurryFiles.length === 1
        ? `Image "${blurryFiles[0]}" is too blurry. Please retake with better focus.`
        : `${blurryFiles.length} images are too blurry. Please retake with better focus.`;

      toast.error(message, {
        style: {
          fontSize: "1.2rem",
          padding: "1.5rem",
          fontWeight: "500",
        },
        duration: 5000,
      });
    }

    if (validFiles.length > 0) {
      setAttachedFiles((prev) => [...prev, ...validFiles]);
      if (blurryFiles.length === 0) {
        toast.success(`${validFiles.length} image${validFiles.length > 1 ? 's' : ''} added successfully!`);
      }
    }
  };

  const handleCameraClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = cfg.allowedFileTypes?.join(",") || "image/*,application/pdf";
    input.capture = "environment";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        processFiles(files);
      }
    };
    input.click();
  };

  const handleUploadClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = cfg.allowedFileTypes?.join(",") || "image/*,application/pdf";
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length > 0) {
        processFiles(files);
      }
    };
    input.click();
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    setAttachedFiles([]);
  };

  const handleFieldChange = (field: WorkflowFormField, rawValue: string) => {
    let nextValue = rawValue;
    if (field.field_type === "number") {
      nextValue = rawValue.replace(/[^\d]/g, "");
    } else if (field.field_type === "text") {
      const keyLower = field.field_key.toLowerCase();
      if (keyLower.includes("mobile") || keyLower.includes("phone")) {
        nextValue = rawValue.replace(/\D/g, "");
      }
    }

    setFormValues((prev) => ({
      ...prev,
      [field.field_key]: nextValue,
    }));
    setFieldErrors((prev) => ({
      ...prev,
      [field.field_key]: "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (attachedFiles.length === 0) {
      toast.error("Please upload at least one prescription image");
      setUploadStatus({
        type: "error",
        message: "Please upload at least one prescription image",
      });
      return;
    }

    // Validate workflow selection if workflows are available
    if (uploadWorkflows.length > 0 && !selectedWorkflowCode) {
      toast.error("Please select a workflow");
      setUploadStatus({
        type: "error",
        message: "Please select a workflow",
      });
      return;
    }

    // Debug workflow codes
    // console.log("[Upload Modal] Workflow codes:", {
    //   selectedWorkflowCode,
    //   uploadWorkflow: uploadWorkflow?.workflow_code,
    //   patientWorkflow: patientWorkflow?.workflow_code,
    //   allWorkflows: rawWorkflows,
    // });

    const errors: Record<string, string> = {};
    const normalizedForm: Record<string, string | number> = {};

    formSchema.forEach((field) => {
      const rawValue = formValues[field.field_key] ?? "";
      const value = typeof rawValue === "string" ? rawValue.trim() : rawValue;
      const isPhoneField =
        field.field_key.toLowerCase().includes("mobile") ||
        field.field_key.toLowerCase().includes("phone");

      if (field.required && !value) {
        errors[field.field_key] = `${field.field_name} is required`;
      }

      // Only validate if value is provided
      if (value) {
        if (field.field_type === "number" && isNaN(Number(value))) {
          errors[field.field_key] = `${field.field_name} must be a valid number`;
        } else if (
          isPhoneField &&
          typeof value === "string" &&
          value.length !== 10
        ) {
          errors[field.field_key] = `${field.field_name} must be 10 digits`;
        }
      }

      if (field.field_type === "number" && value) {
        normalizedForm[field.field_key] = Number(value);
      } else {
        normalizedForm[field.field_key] = value ?? "";
      }
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      // Show toast for the first error
      const firstError = Object.values(errors)[0];
      toast.error(firstError);
      setUploadStatus({
        type: "error",
        message: "Please correct the highlighted fields.",
      });
      return;
    }

    setIsSubmitting(true);
    setUploadStatus({ type: null, message: "" });

    try {
      // Use selected workflow code if available, otherwise fall back to first UPLOAD workflow
      const workflowCodeToUse = selectedWorkflowCode || uploadWorkflow?.workflow_code;
      // console.log("[Upload Modal] Using workflow code:", workflowCodeToUse);

      // Get the current user's full name
      const uploaderName = user?.user
        ? `${user.user.first_name || ''} ${user.user.last_name || ''}`.trim()
        : undefined;

      await uploadPrescription(
        attachedFiles,
        normalizedForm,
        workflowCodeToUse,
        uploaderName
      );

      setUploadStatus({
        type: "success",
        message: "Prescription uploaded successfully!",
      });

      setAttachedFiles([]);
      setFormValues(initialFormValues);
      setFieldErrors({});
      setSelectedWorkflowCode("");

      onUploadSuccess?.();

      setTimeout(() => {
        setUploadStatus({ type: null, message: "" });
        onClose();
      }, 1500);
    } catch (error) {
      setUploadStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to upload prescription. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClassName = (hasError?: boolean) =>
    cn(
      "w-full rounded-md border-2 bg-white px-3 text-sm shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
      hasError
        ? "border-red-300 focus-visible:border-red-500 focus-visible:ring-red-200/70"
        : "border-[#103a6d]/20 hover:border-[#103a6d]/40 focus-visible:border-[#103a6d] focus-visible:ring-[#103a6d]/40"
    );

  const smartTitle = (raw?: string) => {
    if (!raw) return "";
    const normalized = raw.replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
    if (!normalized) return "";
    return normalized
      .split(" ")
      .map((segment) => {
        const upper = segment.toUpperCase();
        if (FIELD_ACRONYMS.has(upper)) {
          return upper;
        }
        return upper.charAt(0) + segment.slice(1).toLowerCase();
      })
      .join(" ");
  };
  const renderFieldInput = (
    field: WorkflowFormField,
    value: string,
    inputId: string,
    error?: string
  ) => {
    if (field.field_type === "select") {
      const options = field.field_options ?? [];
      if (options.length === 0) {
        return (
          <Input
            id={inputId}
            value={value}
            onChange={(event) => handleFieldChange(field, event.target.value)}
            placeholder={`Enter ${field.field_name.toLowerCase()}`}
            className={cn(fieldClassName(!!error), "h-11")}
          />
        );
      }

      return (
        <Select
          value={value || undefined}
          onValueChange={(option) => handleFieldChange(field, option)}
        >
          <SelectTrigger
            id={inputId}
            aria-label={field.field_name}
            className={cn(fieldClassName(!!error), "h-11 justify-between")}
          >
            <SelectValue
              placeholder={`Select ${field.field_name.toLowerCase()}`}
            />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    if (field.field_type === "textarea") {
      return (
        <Textarea
          id={inputId}
          value={value}
          onChange={(event) => handleFieldChange(field, event.target.value)}
          placeholder={`Enter ${field.field_name.toLowerCase()}`}
          className={cn(fieldClassName(!!error), "min-h-[120px] py-3")}
        />
      );
    }

    if (field.field_type === "radio") {
      return (
        <RadioGroup
          value={value}
          onValueChange={(val) => handleFieldChange(field, val)}
          className="flex flex-row gap-3 mt-2"
        >
          {field.field_options?.map((option) => (
            <label
              key={option}
              htmlFor={`${inputId}-${option}`}
              className={cn(
                "flex-1 px-4 py-3 text-center text-sm font-medium border-2 rounded-lg cursor-pointer transition-all",
                value === option
                  ? "border-[#103a6d] bg-[#103a6d]/5 text-[#103a6d]"
                  : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
              )}
            >
              <RadioGroupItem
                value={option}
                id={`${inputId}-${option}`}
                className="sr-only"
              />
              {option}
            </label>
          ))}
        </RadioGroup>
      );
    }

    const isPhoneField =
      field.field_key.toLowerCase().includes("mobile") ||
      field.field_key.toLowerCase().includes("phone");

    if (field.field_type === "number") {
      return (
        <Input
          id={inputId}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={value}
          onChange={(event) => handleFieldChange(field, event.target.value)}
          placeholder={`Enter ${field.field_name.toLowerCase()}`}
          className={cn(fieldClassName(!!error), "h-11")}
        />
      );
    }

    return (
      <Input
        id={inputId}
        type="text"
        inputMode={isPhoneField ? "tel" : "text"}
        maxLength={isPhoneField ? 10 : undefined}
        value={value}
        onChange={(event) => handleFieldChange(field, event.target.value)}
        placeholder={`Enter ${field.field_name.toLowerCase()}`}
        className={cn(fieldClassName(!!error), "h-11")}
      />
    );
  };

  return (
    <Drawer
      open={isOpen}
      onOpenChange={handleDrawerOpenChange}
      direction="right"
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right">
        <div className="flex h-full flex-col bg-white">
          <DrawerHeader className="flex flex-row items-start justify-between border-b border-gray-100 pb-4">
            <div>
              <DrawerTitle className="text-xl font-bold text-gray-900">
                Upload Prescription
              </DrawerTitle>
              <p className="text-sm text-gray-500 mt-1">
                Add new prescription images and capture patient details quickly.
              </p>
            </div>
            <DrawerClose asChild>
              <Button
                type="button"
                variant="ghost"
                className="h-9 w-9 rounded-full text-gray-500"
              >
                <X className="w-5 h-5" />
              </Button>
            </DrawerClose>
          </DrawerHeader>

          <div className="flex-1 overflow-y-auto px-6 pb-8 pt-4 space-y-4">
            {/* <div className="border border-blue-100 bg-blue-50 text-blue-800 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm">Upload Guidelines</h4>
                <p className="text-sm text-blue-700 mt-1">
                  Ensure images are clear and include patient identifiers. Allowed formats: JPG, PNG, PDF.
                </p>
              </div>
            </div> */}

            {uploadStatus.type === "success" && (
              <div className="border border-green-200 bg-green-50 text-green-800 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Upload Successful</h4>
                  <p className="text-sm text-green-700 mt-1">
                    {uploadStatus.message}
                  </p>
                </div>
              </div>
            )}

            {uploadStatus.type === "error" && (
              <div className="border border-red-200 bg-red-50 text-red-800 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Upload Failed</h4>
                  <p className="text-sm text-red-700 mt-1">
                    {uploadStatus.message}
                  </p>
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
                    <Label className="text-xs font-semibold uppercase tracking-wide text-[#103a6d]">
                      Attached Files ({attachedFiles.length})
                    </Label>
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
                      const isImage = file.type.startsWith("image/");
                      const url = isImage
                        ? URL.createObjectURL(file)
                        : undefined;
                      return (
                        <div
                          key={index}
                          className="relative flex h-24 items-center justify-center overflow-hidden rounded-lg border-2 border-[#103a6d]/15 bg-white shadow-sm transition hover:border-[#103a6d]/40"
                        >
                          {isImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={url}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex items-center justify-center w-full h-full text-gray-600 px-2">
                              <FileText className="w-5 h-5 mr-2" />
                              <span className="text-xs truncate">
                                {file.name}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors"
                            aria-label="Remove file"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {uploadWorkflows.length > 0 && (
                <div
                  className={cn(
                    "rounded-xl border border-[#103a6d]/10 bg-[#f5f8fd] p-4 shadow-sm transition hover:border-[#103a6d]/30"
                  )}
                >
                  <div className="space-y-2">
                    <Label
                      htmlFor="workflow-select"
                      className="text-sm font-semibold tracking-wide text-[#103a6d]"
                    >
                      Workflow
                      <span className="text-red-500"> *</span>
                    </Label>
                    <Select
                      value={selectedWorkflowCode}
                      onValueChange={(value) => setSelectedWorkflowCode(value)}
                    >
                      <SelectTrigger
                        id="workflow-select"
                        aria-label="Select Workflow"
                        className={cn(fieldClassName(false), "h-11 justify-between")}
                      >
                        <SelectValue placeholder="Select workflow" />
                      </SelectTrigger>
                      <SelectContent>
                        {uploadWorkflows.map((workflow) => (
                          <SelectItem
                            key={workflow.workflow_code}
                            value={workflow.workflow_code || ""}
                          >
                            {workflow.workflow_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {formSchema.map((field) => {
                const value = formValues[field.field_key] ?? "";
                const error = fieldErrors[field.field_key];
                const inputId = `upload-field-${field.field_key}`;
                const isSelectField =
                  field.field_type === "select" &&
                  (field.field_options?.length ?? 0) > 0;

                return (
                  <div
                    key={field.field_key}
                    className={cn(
                      "rounded-xl border border-[#103a6d]/10 bg-[#f5f8fd] p-4 shadow-sm transition",
                      error
                        ? "border-red-200 bg-red-50/70"
                        : "hover:border-[#103a6d]/30"
                    )}
                  >
                    <div className="space-y-2">
                      <Label
                        htmlFor={isSelectField ? undefined : inputId}
                        className="text-sm font-semibold tracking-wide text-[#103a6d]"
                      >
                        {smartTitle(field.field_name)}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      {renderFieldInput(field, value, inputId, error)}
                      {error && (
                        <p className="text-xs font-medium text-red-500">
                          {error}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#103a6d]  hover:bg-[#103a6d] h-12 disabled:opacity-50 disabled:cursor-not-allowed"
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
  );
}
