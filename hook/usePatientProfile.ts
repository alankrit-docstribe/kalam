import { useState, useEffect } from "react";
import type {
  Patient,
  PatientProfileApiResponse,
  PrescriptionImage,
  PrescriptionImageFile,
} from "@/lib/types/patient.types";

interface UsePatientProfileReturn {
  patient: Patient | null;
  loading: boolean;
  error: string | null;
  refetch: (isBackground?: boolean) => Promise<void>;
  updatePatient: (updates: Partial<Patient>) => void;
}

interface PrescriptionUrlsResponse {
  success: boolean;
  data?: {
    files: PrescriptionImageFile[];
    total_count: number;
    cached_count: number;
    generated_count: number;
  };
  message?: string;
  error?: string;
}

export function usePatientProfile(patientId: string): UsePatientProfileReturn {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrescriptionImages = async (
    prescriptionIds: string[]
  ): Promise<PrescriptionImage[]> => {
    if (prescriptionIds.length === 0) {
      return [];
    }

    try {
      // POST request with file_ids in body
      const response = await fetch(`/api/patients/${patientId}/prescriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file_ids: prescriptionIds,
          use_cache: true,
        }),
      });

      const data: PrescriptionUrlsResponse = await response.json();

      if (!response.ok) {
        console.error(
          "[usePatientProfile] Failed to fetch prescription images:",
          data.error
        );
        return [];
      }

      if (data.success && data.data?.files) {
        // Transform the response to match our PrescriptionImage structure
        // Use prescription_id from API response (NOT file_id)
        const prescriptionImages: PrescriptionImage[] = data.data.files
          .filter((file) => file.url && !file.error)
          .map((file) => ({
            prescription_id: file.prescription_id, // Changed from file.file_id to file.prescription_id
            image_urls: [file.url],
            uploaded_by: undefined, // Backend doesn't provide this in the current response
            file_types: file.file_type ? [file.file_type] : undefined, // Preserve file type information
          }));

        console.log(
          "[usePatientProfile] Fetched prescription images:",
          prescriptionImages
        );
        return prescriptionImages;
      }

      return [];
    } catch (err) {
      console.error(
        "[usePatientProfile] Error fetching prescription images:",
        err
      );
      return [];
    }
  };

  const fetchPatientProfile = async (isBackground = false) => {
    if (!patientId) {
      setError("Patient ID is required");
      if (!isBackground) setLoading(false);
      return;
    }

    try {
      if (!isBackground) setLoading(true);
      if (!isBackground) setError(null);

      const response = await fetch(`/api/patients/${patientId}/profile`);
      const data: PatientProfileApiResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch patient profile");
      }

      if (data.success && data.data?.patient) {
        const patientData = data.data.patient;

        // Fetch prescription images for each visit
        if (patientData.visits && patientData.visits.length > 0) {
          const visitsWithImages = await Promise.all(
            patientData.visits.map(async (visit) => {
              if (visit.prescription_ids && visit.prescription_ids.length > 0) {
                const prescriptionImages = await fetchPrescriptionImages(
                  visit.prescription_ids
                );
                return {
                  ...visit,
                  prescription_images: prescriptionImages,
                };
              }
              return visit;
            })
          );

          patientData.visits = visitsWithImages;
        }

        setPatient(patientData);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "An unknown error occurred";
      if (!isBackground) setError(errorMessage);
      console.error("[usePatientProfile] Error:", err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientProfile();
  }, [patientId]);

  // Polling effect for clinical summary
  useEffect(() => {
    let pollTimer: NodeJS.Timeout;

    // Check if we need to poll
    // We poll if patient is verified BUT clinical summary is missing or empty
    const hasSummary =
      patient?.clinical_summary?.summary_note ||
      patient?.clinical_summary?.ip_potential?.clinical_note;
    const shouldPoll = patient && patient.is_verified && !hasSummary;

    if (shouldPoll) {
      pollTimer = setTimeout(() => {
        // console.log("[usePatientProfile] Polling for clinical summary...");
        fetchPatientProfile(true); // Background fetch
      }, 3000); // Poll every 3 seconds
    }

    return () => {
      if (pollTimer) clearTimeout(pollTimer);
    };
  }, [patient, patientId]);

  const updatePatient = (updates: Partial<Patient>) => {
    if (patient) {
      setPatient({ ...patient, ...updates });
    }
  };

  return {
    patient,
    loading,
    error,
    refetch: (isBackground?: boolean) => fetchPatientProfile(isBackground),
    updatePatient,
  };
}
