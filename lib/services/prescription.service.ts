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
