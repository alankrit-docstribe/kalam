"use client";

import { useState, useEffect } from "react";
import { usePatientSearch } from "@/hook/usePatientSearch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

/**
 * Patient Search Component
 * Provides a search interface for finding patients by name, phone, or UHID
 */
export function PatientSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const {
    results,
    loading,
    error,
    totalCount,
    currentPage,
    totalPages,
    pageSize,
    search,
    clearResults,
  } = usePatientSearch();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Trigger search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      search({ q: debouncedQuery, page: 1, page_size: 20 });
    } else if (debouncedQuery.trim().length === 0) {
      clearResults();
    }
  }, [debouncedQuery, search, clearResults]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      search({ q: query, page: 1, page_size: 20 });
    }
  };

  const handlePageChange = (newPage: number) => {
    if (query.trim().length >= 2) {
      search({ q: query, page: newPage, page_size: pageSize });
    }
  };

  const handlePatientClick = (patientId: string) => {
    router.push(`/patient/${patientId}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      {/* Search Input */}
      <Card>
        <CardHeader>
          <CardTitle>Search Patients</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by name, phone, or UHID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button type="submit" disabled={loading || query.trim().length < 2}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                "Search"
              )}
            </Button>
          </form>
          {query.trim().length > 0 && query.trim().length < 2 && (
            <p className="text-sm text-muted-foreground mt-2">
              Please enter at least 2 characters to search
            </p>
          )}
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Search Results ({totalCount} patient{totalCount !== 1 ? "s" : ""} found)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {results.map((patient) => (
              <div
                key={patient.patient_id}
                onClick={() => handlePatientClick(patient.patient_id)}
                className="p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="font-semibold">{patient.phi.name || "Unknown"}</h3>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>UHID: {patient.uhid}</p>
                      <p>Phone: {patient.phi.mobile || "N/A"}</p>
                      {patient.phi.age && <p>Age: {patient.phi.age}</p>}
                      {patient.phi.gender && <p>Gender: {patient.phi.gender}</p>}
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="text-xs font-medium">
                      {patient.workflow_code?.replace(/_/g, " ").toUpperCase()}
                    </div>
                    {patient.status && (
                      <div className="text-xs text-muted-foreground">
                        Status: {patient.status}
                      </div>
                    )}
                    {patient.is_verified && (
                      <div className="text-xs text-green-600 font-medium">
                        ✓ Verified
                      </div>
                    )}
                  </div>
                </div>

                {/* Clinical Summary Highlights */}
                {patient.clinical_summary?.risk_stratification && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Risk: </span>
                        <span className="font-medium capitalize">
                          {patient.clinical_summary.risk_stratification.risk_category}
                        </span>
                      </div>
                      {patient.follow_up_date && (
                        <div>
                          <span className="text-muted-foreground">Follow-up: </span>
                          <span className="font-medium">
                            {new Date(patient.follow_up_date).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1 || loading}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages || loading}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {!loading && debouncedQuery.length >= 2 && results.length === 0 && !error && (
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              No patients found matching &quot;{debouncedQuery}&quot;
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
