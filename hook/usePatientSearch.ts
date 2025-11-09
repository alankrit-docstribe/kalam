import { useState, useCallback } from "react";
import { searchPatients } from "@/lib/services/patient.service";
import type { PatientSearchResult, PatientSearchParams } from "@/lib/types/patient.types";

interface UsePatientSearchReturn {
  results: PatientSearchResult[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  search: (params: PatientSearchParams) => Promise<void>;
  clearResults: () => void;
}

/**
 * Custom hook for patient search functionality
 * @returns Search state and search function
 */
export function usePatientSearch(): UsePatientSearchReturn {
  const [results, setResults] = useState<PatientSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const search = useCallback(async (params: PatientSearchParams) => {
    try {
      setLoading(true);
      setError(null);

      const response = await searchPatients(params);

      if (response.success && response.data) {
        setResults(response.data.patients);
        setTotalCount(response.data.total_count);
        setCurrentPage(response.data.page);
        setTotalPages(response.data.total_pages);
        setPageSize(response.data.page_size);
      } else {
        throw new Error(response.error || response.message || "Failed to search patients");
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      setError(errorMessage);
      console.error("[usePatientSearch] Error:", err);
      setResults([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
    setTotalCount(0);
    setCurrentPage(1);
    setTotalPages(0);
  }, []);

  return {
    results,
    loading,
    error,
    totalCount,
    currentPage,
    totalPages,
    pageSize,
    search,
    clearResults,
  };
}
