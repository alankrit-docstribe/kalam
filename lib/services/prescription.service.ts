/**
 * Prescription API Service
 * Handles prescription upload and related operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import { getUploader } from "@/lib/services/storage/factory";
import type { StorageProvider } from "@/lib/services/storage/types";
import cfg from "@/lib/services/prescriptionconfig.json" assert { type: "json" };

export interface PrescriptionFile {
  filename: string;
  file_type: string;
  file_size: number;
}

export interface UploadPrescriptionRequest {
  files: PrescriptionFile[];
  admission_advised?: boolean;
  patient_number?: string;
}

export interface UploadUrlFile {
  file_id: string;
  upload_url: string;
  expires_in: number;
  max_file_size: number;
}

export interface UploadUrlResponse {
  success: boolean;
  data: {
    files: UploadUrlFile[];
  };
  message: string;
}

export interface UploadPrescriptionResponse {
  success: boolean;
  message?: string;
  prescription_id?: string;
  // Add other response fields as needed based on your API response
}

export interface PatientVisit {
  name: string;
  uhid: string;
  status: string;
  created_at: string;
  workflow_type: string;
  is_escalated: boolean;
  escalation_level: string;
  mobile: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  patient_number?: string;
  admission_advised?: boolean;
  files: {
    file_id: string;
    filename: string;
    file_type: string;
    file_size: number;
    file_url?: string;
    uploaded_at: string;
  }[];
  created_at: string;
  updated_at: string;
  status?: string;
  // Fields from PatientVisit (for compatibility)
  name?: string;
  uhid?: string;
  mobile?: string;
}

export interface GetPrescriptionsResponse {
  success: boolean;
  data?: {
    prescriptions?: Prescription[];
    patient_visits?: PatientVisit[];
    counts?: {
      uploaded: number;
      processing: number;
      completed: number;
      total: number;
      pending_review: number;
    };
    total?: number;
    page?: number;
    limit?: number;
  };
  // Alternative response format (direct array)
  prescriptions?: Prescription[];
  patient_visits?: PatientVisit[];
  total?: number;
  count?: number;
  page?: number;
  limit?: number;
  message?: string;
}

const storageProvider = (cfg.storageProvider as StorageProvider) || "gcp";
const uploader = getUploader(storageProvider);

/**
 * Upload prescription files
 * Uses Next.js API route to avoid CORS issues
 */
export async function uploadPrescription(
  files: File[],
  admissionAdvised: boolean,
  patientNumber: string
): Promise<UploadPrescriptionResponse> {
  try {
    console.log("[Prescription Upload] Starting upload process", {
      fileCount: files.length,
      admissionAdvised,
      patientNumber,
    });

    // Validate and filter files by allowed types
    const allowed = new Set((cfg.allowedFileTypes || []) as string[]);
    const filteredFiles = files.filter(
      (f) => allowed.size === 0 || allowed.has(f.type)
    );
    if (filteredFiles.length !== files.length) {
      console.warn(
        "[Prescription Upload] Some files were filtered due to unsupported type",
        {
          allowed: Array.from(allowed),
        }
      );
    }
    if (filteredFiles.length === 0) {
      throw new Error("No supported files to upload");
    }

    // Step 1: Prepare file metadata
    const fileMetadata: PrescriptionFile[] = filteredFiles.map((file) => ({
      filename: file.name,
      file_type: file.type,
      file_size: file.size,
    }));

    console.log("[Prescription Upload] File metadata prepared:", fileMetadata);

    const requestBody: UploadPrescriptionRequest = {
      files: fileMetadata,
    };

    // Step 2: Get upload URLs from backend
    console.log("[Prescription Upload] Requesting upload URLs from backend");
    const response = await fetchWithAuth("/api/prescriptions/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Prescription Upload] Failed to get upload URLs:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Upload failed with status: ${response.status}`
      );
    }

    const uploadUrlResponse: UploadUrlResponse = await response.json();
    console.log("[Prescription Upload] Received upload URLs:", {
      fileCount: uploadUrlResponse.data?.files?.length,
      expiresIn: uploadUrlResponse.data?.files?.[0]?.expires_in,
    });

    if (!uploadUrlResponse.success || !uploadUrlResponse.data?.files) {
      console.error(
        "[Prescription Upload] Invalid response from server:",
        uploadUrlResponse
      );
      throw new Error("Failed to get upload URLs from server");
    }

    // Step 3: Upload each file to GCS using the signed URLs
    console.log(
      `[Prescription Upload] Starting GCS uploads for ${files.length} files`
    );
    const uploadPromises = filteredFiles.map(async (file, index) => {
      const uploadUrlData = uploadUrlResponse.data.files[index];
      if (!uploadUrlData) {
        console.error(
          `[Prescription Upload] No upload URL for file at index ${index}:`,
          file.name
        );
        throw new Error(`No upload URL provided for file: ${file.name}`);
      }

      // Check file size against max allowed
      if (file.size > uploadUrlData.max_file_size) {
        console.error(`[Prescription Upload] File size exceeds limit:`, {
          filename: file.name,
          size: file.size,
          maxSize: uploadUrlData.max_file_size,
        });
        throw new Error(
          `File ${file.name} exceeds maximum size of ${uploadUrlData.max_file_size} bytes`
        );
      }

      // Upload using selected provider
      try {
        await uploader.upload(file, uploadUrlData.upload_url);
        console.log(
          `[Upload] Successfully uploaded: ${file.name} via ${storageProvider}`
        );
      } catch (e) {
        console.error(
          `[Upload] Failed uploading ${file.name} via ${storageProvider}`,
          e
        );
        throw e;
      }
    });

    // Wait for all uploads to complete
    await Promise.all(uploadPromises);
    console.log("[Prescription Upload] All files uploaded successfully");

    // Step 4: Return success response
    return {
      success: true,
      message: uploadUrlResponse.message || "Files uploaded successfully",
    };
  } catch (error) {
    console.error("[Prescription Upload] Upload process failed:", error);
    throw error;
  }
}

/**
 * Get prescriptions
 * Fetches prescriptions from the backend API
 */
export async function getPrescriptions(): Promise<GetPrescriptionsResponse> {
  try {
    console.log("[Prescription Service] Fetching prescriptions");

    const response = await fetchWithAuth("/api/prescriptions", {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Prescription Service] Failed to fetch prescriptions:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to fetch prescriptions with status: ${response.status}`
      );
    }

    const data: GetPrescriptionsResponse = await response.json();

    console.log(
      "[Prescription Service] Raw API response:",
      JSON.stringify(data, null, 2)
    );

    // Normalize the response to handle both formats
    let prescriptions: Prescription[] = [];
    let total = 0;

    // Check for patient_visits (the actual API format)
    if (data.data?.patient_visits) {
      console.log(
        "[Prescription Service] Using patient_visits format (data.data.patient_visits)"
      );
      // Convert PatientVisit to Prescription format
      prescriptions = data.data.patient_visits.map((visit: PatientVisit) => ({
        id: visit.uhid,
        patient_id: visit.uhid,
        patient_number: visit.uhid,
        name: visit.name,
        uhid: visit.uhid,
        mobile: visit.mobile,
        admission_advised: visit.is_escalated,
        status: visit.status,
        created_at: visit.created_at,
        updated_at: visit.created_at,
        files: [],
      }));
      total = data.data.counts?.total || prescriptions.length;
    } else if (data.patient_visits) {
      console.log("[Prescription Service] Using patient_visits format (data.patient_visits)");
      prescriptions = data.patient_visits.map((visit: PatientVisit) => ({
        id: visit.uhid,
        patient_id: visit.uhid,
        patient_number: visit.uhid,
        name: visit.name,
        uhid: visit.uhid,
        mobile: visit.mobile,
        admission_advised: visit.is_escalated,
        status: visit.status,
        created_at: visit.created_at,
        updated_at: visit.created_at,
        files: [],
      }));
      total = data.count || prescriptions.length;
    } else if (data.data?.prescriptions) {
      // Format 1: { success: true, data: { prescriptions: [], total: n } }
      console.log(
        "[Prescription Service] Using Format 1 (data.data.prescriptions)"
      );
      prescriptions = data.data.prescriptions;
      total = data.data.total || prescriptions.length;
    } else if (data.prescriptions) {
      // Format 2: { success: true, prescriptions: [], total: n }
      console.log("[Prescription Service] Using Format 2 (data.prescriptions)");
      prescriptions = data.prescriptions;
      total = data.total || data.count || prescriptions.length;
    } else {
      console.warn(
        "[Prescription Service] No prescriptions found in response. Response keys:",
        Object.keys(data)
      );
    }

    console.log("[Prescription Service] Prescriptions fetched successfully:", {
      total,
      count: prescriptions.length,
      prescriptions: prescriptions,
    });

    // Return normalized format
    return {
      success: data.success,
      data: {
        prescriptions,
        total,
        page: data.page || data.data?.page,
        limit: data.limit || data.data?.limit,
      },
      message: data.message,
    };
  } catch (error) {
    console.error(
      "[Prescription Service] Error fetching prescriptions:",
      error
    );
    throw error;
  }
}
