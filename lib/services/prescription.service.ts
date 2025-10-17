/**
 * Prescription API Service
 * Handles prescription upload and related operations
 */

import { fetchWithAuth } from "@/lib/utils/api-client";
import useState from "react";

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

/**
 * Convert File objects to base64 strings for upload
 */
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === "string") {
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = reader.result.split(",")[1];
        resolve(base64);
      } else {
        reject(new Error("Failed to convert file to base64"));
      }
    };
    reader.onerror = (error) => reject(error);
  });
}

/**
 * Upload a file to Google Cloud Storage using a signed URL
 */
async function uploadFileToGCS(file: File, uploadUrl: string): Promise<void> {
  try {
    console.log(`[GCS Upload] Starting upload for file: ${file.name}`, {
      size: file.size,
      type: file.type,
      url: uploadUrl.substring(0, 100) + "...",
    });

    const response = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
      mode: "cors",
    }).catch((fetchError) => {
      console.error(`[GCS Upload] Fetch failed for ${file.name}:`, {
        error: fetchError,
        message: fetchError.message,
        uploadUrlStart: uploadUrl.substring(0, 100),
      });
      throw new Error(
        `Network error uploading ${file.name}: ${fetchError.message}. This might be a CORS issue - check that the GCS bucket has CORS configured.`
      );
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "No error details");
      console.error(`[GCS Upload] Failed to upload ${file.name}:`, {
        status: response.status,
        statusText: response.statusText,
        errorDetails: errorText,
        headers: Object.fromEntries(response.headers.entries()),
      });
      throw new Error(
        `Failed to upload file ${file.name} to GCS: ${response.status} ${response.statusText}`
      );
    }

    console.log(`[GCS Upload] Successfully uploaded: ${file.name}`);
  } catch (error) {
    console.error(`[GCS Upload] Error uploading ${file.name}:`, error);
    throw error;
  }
}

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

    // Step 1: Prepare file metadata
    const fileMetadata: PrescriptionFile[] = files.map((file) => ({
      filename: file.name,
      file_type: file.type,
      file_size: file.size,
    }));

    console.log("[Prescription Upload] File metadata prepared:", fileMetadata);

    const requestBody: UploadPrescriptionRequest = {
      files: fileMetadata,
      admission_advised: admissionAdvised,
      patient_number: patientNumber,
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
    const uploadPromises = files.map(async (file, index) => {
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

      await uploadFileToGCS(file, uploadUrlData.upload_url);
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
