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

export interface ConfirmUploadRequest {
  prescriptions: Array<{
    files: string[]; // array of file_id from upload-url step
    form: Record<string, string | number>; // arbitrary form data (e.g., mobile, name)
  }>;
  workflow_code?: string;
}

export interface ConfirmUploadResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export interface PatientVisit {
  id: string;
  name: string;
  uhid: string;
  status: string;
  created_at: string;
  workflow_type: string;
  is_escalated: boolean;
  escalation_level: string;
  mobile: string;
  file_ids?: string[];
  uploaded_by?: string; // first name of uploader (backend-enriched)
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
  uploaded_by?: string;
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
 * Helper function to format file size
 */
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
};

/**
 * Compress image files before upload
 */
const compressImage = async (file: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    try {
      // Only compress images, not PDFs or other files
      if (!file.type.startsWith('image/')) {
        console.log(`[Compression] Skipping non-image file: ${file.name}`);
        resolve(file);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      const img = new Image();

      img.onload = () => {
        try {
          const maxWidth = 1200;
          const maxHeight = 1200;
          let { width, height } = img;

          if (width > height) {
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to create blob'));
                return;
              }

              URL.revokeObjectURL(img.src); // Clean up

              // Create a new File object from the blob
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });

              resolve(compressedFile);
            },
            'image/jpeg',
            0.8
          );
        } catch (error) {
          URL.revokeObjectURL(img.src); // Clean up
          reject(new Error('Failed to compress image'));
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(img.src); // Clean up
        reject(new Error('Failed to load image'));
      };

      img.src = URL.createObjectURL(file);
    } catch (error) {
      reject(new Error('Failed to process image'));
    }
  });
};

/**
 * Upload prescription files
 * Uses Next.js API route to avoid CORS issues
 */
export async function uploadPrescription(
  files: File[],
  formValues: Record<string, string | number>,
  workflowCode?: string,
  uploadedBy?: string
): Promise<UploadPrescriptionResponse> {
  try {
    // console.log("[Prescription Upload] Starting upload process", {
    //   fileCount: files.length,
    //   formValues,
    //   workflowCode,
    // });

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

    // console.log("[Prescription Upload] File metadata prepared:", fileMetadata);

    const requestBody: UploadPrescriptionRequest = {
      files: fileMetadata,
    };

    // Step 2: Get upload URLs from backend
    // console.log("[Prescription Upload] Requesting upload URLs from backend");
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
    // console.log("[Prescription Upload] Received upload URLs:", {
    //   fileCount: uploadUrlResponse.data?.files?.length,
    //   expiresIn: uploadUrlResponse.data?.files?.[0]?.expires_in,
    // });

    if (!uploadUrlResponse.success || !uploadUrlResponse.data?.files) {
      console.error(
        "[Prescription Upload] Invalid response from server:",
        uploadUrlResponse
      );
      throw new Error("Failed to get upload URLs from server");
    }

    // Step 3: Compress images before upload
    console.log(`[Prescription Upload] Compressing ${filteredFiles.length} files`);
    const compressedFiles: File[] = [];

    for (let i = 0; i < filteredFiles.length; i++) {
      const originalFile = filteredFiles[i];
      const originalSize = originalFile.size;

      console.log(`[Compression] Original file: ${originalFile.name}, Size: ${formatFileSize(originalSize)}`);

      try {
        const compressedFile = await compressImage(originalFile);
        const compressedSize = compressedFile.size;
        const compressionRatio = ((originalSize - compressedSize) / originalSize * 100).toFixed(2);

        console.log(`[Compression] Compressed file: ${compressedFile.name}, Size: ${formatFileSize(compressedSize)}`);
        console.log(`[Compression] Compression ratio: ${compressionRatio}% reduction`);

        compressedFiles.push(compressedFile);
      } catch (error) {
        console.error(`[Compression] Failed to compress ${originalFile.name}, using original:`, error);
        compressedFiles.push(originalFile);
      }
    }

    // Step 4: Upload each file to GCS using the signed URLs
    console.log(
      `[Prescription Upload] Starting GCS uploads for ${compressedFiles.length} files`
    );
    const fileIds: string[] = [];
    const uploadPromises = compressedFiles.map(async (file, index) => {
      const uploadUrlData = uploadUrlResponse.data.files[index];
      if (!uploadUrlData) {
        console.error(
          `[Prescription Upload] No upload URL for file at index ${index}:`,
          file.name
        );
        throw new Error(`No upload URL provided for file: ${file.name}`);
      }

      // Track the file_id for confirm step (preserve order with files submitted)
      fileIds[index] = uploadUrlData.file_id;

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
        console.log(`[Upload] Uploading: ${file.name} (${formatFileSize(file.size)}) via ${storageProvider}`);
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

    // Step 5: Confirm upload with backend, sending file_ids and form data
    const confirmPayload: ConfirmUploadRequest = {
      prescriptions: [
        {
          files: fileIds.filter(Boolean),
          form: formValues,
        },
      ],
    };

    // console.log("[Prescription Upload] workflowCode parameter:", workflowCode);
    // console.log("[Prescription Upload] workflowCode is truthy?", !!workflowCode);

    if (workflowCode) {
      confirmPayload.workflow_code = workflowCode;
      // console.log("[Prescription Upload] Added workflow_code to payload:", workflowCode);
    } else {
      console.warn(
        "[Prescription Upload] No workflow_code provided - will not be sent!"
      );
    }

    // console.log(
    //   "[Prescription Upload] Final confirm payload:",
    //   JSON.stringify(confirmPayload, null, 2)
    // );

    const confirmRes = await fetchWithAuth(
      "/api/prescriptions/confirm-upload",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(confirmPayload),
      }
    );

    if (!confirmRes.ok) {
      const err = await confirmRes.json().catch(() => ({}));
      console.error("[Prescription Upload] Confirm upload failed:", {
        status: confirmRes.status,
        err,
      });
      throw new Error(
        err.message ||
          err.error ||
          `Confirm upload failed with status ${confirmRes.status}`
      );
    }

    const confirmData: ConfirmUploadResponse = await confirmRes.json();
    console.log("[Prescription Upload] Confirm upload success:", confirmData);

    // Step 6: Return success
    return {
      success: true,
      message:
        confirmData.message ||
        uploadUrlResponse.message ||
        "Prescription uploaded and confirmed successfully",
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
/**
 * Get prescriptions (optionally filtered)
 * @param filters.date Optional date in dd-MM-yyyy format to filter results
 * @param filters.limit Optional limit for pagination (number of items per page)
 * @param filters.offset Optional offset for pagination (number of items to skip)
 */
export async function getPrescriptions(filters?: {
  date?: string;
  limit?: number;
  offset?: number;
}): Promise<GetPrescriptionsResponse> {
  try {
    // console.log("[Prescription Service] Fetching prescriptions", filters);

    // Build query string
    const qs = new URLSearchParams();
    if (filters?.date) {
      qs.set("date", filters.date);
    }
    if (filters?.limit !== undefined) {
      qs.set("limit", filters.limit.toString());
    }
    if (filters?.offset !== undefined && filters?.limit !== undefined) {
      // Convert offset to page number: page = (offset / limit) + 1
      const page = Math.floor(filters.offset / filters.limit) + 1;
      qs.set("page", page.toString());
    }

    const url = `/api/prescriptions${qs.toString() ? `?${qs.toString()}` : ""}`;

    const response = await fetchWithAuth(url, {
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

    // console.log(
    //   "[Prescription Service] Raw API response:",
    //   JSON.stringify(data, null, 2)
    // );

    // Normalize the response to handle multiple backend formats
    let prescriptions: Prescription[] = [];
    let total = 0;

    if (data.data?.prescriptions) {
      // Format 1: { success: true, data: { prescriptions: [], total: n } }
      // console.log(
      //   "[Prescription Service] Using Format 1 (data.data.prescriptions)"
      // );
      // prescriptions = data.data.prescriptions;
      total = data.data.total || prescriptions.length;
    } else if (data.data?.patient_visits) {
      // Format 1b: { success: true, data: { patient_visits: [] } }
      // console.log(
      //   "[Prescription Service] Using Format 1b (data.data.patient_visits)"
      // );
      prescriptions = (data.data.patient_visits || []).map((v) => ({
        id: v.id,
        // We don't have a separate patient_id in this format, use uhid as a stable identifier
        patient_id: v.uhid || "unknown",
        files: [],
        created_at: v.created_at,
        updated_at: v.created_at,
        status: v.status,
        // Compatibility fields used by UI transformer
        name: v.name,
        uhid: v.uhid,
        mobile: v.mobile,
        file_ids: v.file_ids,
        // Pass through uploader first name so UI can show it
        uploaded_by: v.uploaded_by,
      }));
      total = data.data.counts?.total || prescriptions.length;
    } else if (data.prescriptions) {
      // Format 2: { success: true, prescriptions: [], total: n }
      // console.log("[Prescription Service] Using Format 2 (data.prescriptions)");
      prescriptions = data.prescriptions;
      total = data.total || data.count || prescriptions.length;
    } else if (data.patient_visits) {
      // Format 2b: { success: true, patient_visits: [] }
      // console.log(
      //   "[Prescription Service] Using Format 2b (data.patient_visits)"
      // );
      prescriptions = (data.patient_visits || []).map((v) => ({
        id: v.id,
        patient_id: v.uhid || "unknown",
        files: [],
        created_at: v.created_at,
        updated_at: v.created_at,
        status: v.status,
        name: v.name,
        uhid: v.uhid,
        mobile: v.mobile,
        file_ids: v.file_ids,
      }));
      total = data.count || data.total || prescriptions.length;
    } else {
      console.warn(
        "[Prescription Service] No prescriptions found in response. Response keys:",
        Object.keys(data)
      );
    }

    // console.log("[Prescription Service] Prescriptions fetched successfully:", {
    //   total,
    //   count: prescriptions.length,
    //   prescriptions: prescriptions,
    // });

    // Return normalized format
    return {
      success: data.success,
      data: {
        prescriptions,
        total,
        page: data.page || data.data?.page,
        limit: data.limit || data.data?.limit,
        counts: data.data?.counts,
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

/**
 * Get prescription image URLs by file IDs
 * Fetches signed URLs for prescription images
 */
export interface PrescriptionImageFile {
  file_id: string;
  prescription_id: string;
  url: string;
  expires_in: number;
  error: string | null;
}

export interface GetPrescriptionImageUrlsResponse {
  success: boolean;
  data?: {
    files: PrescriptionImageFile[];
    total_count: number;
    cached_count: number;
    generated_count: number;
  };
  message?: string;
}

export async function getPrescriptionImageUrls(
  patientId: string,
  fileIds: string[]
): Promise<GetPrescriptionImageUrlsResponse> {
  try {
    // console.log("[Prescription Service] Fetching prescription image URLs", {
    //   patientId,
    //   fileIds,
    // });

    const response = await fetchWithAuth(
      `/api/patients/${patientId}/prescriptions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          file_ids: fileIds,
          use_cache: true,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[Prescription Service] Failed to fetch image URLs:", {
        status: response.status,
        errorData,
      });
      throw new Error(
        errorData.message ||
          errorData.error ||
          `Failed to fetch prescription images with status: ${response.status}`
      );
    }

    const data: GetPrescriptionImageUrlsResponse = await response.json();

    // console.log("[Prescription Service] Image URLs fetched successfully:", {
    //   fileCount: data.data?.files?.length,
    // });

    return data;
  } catch (error) {
    console.error(
      "[Prescription Service] Error fetching prescription image URLs:",
      error
    );
    throw error;
  }
}
