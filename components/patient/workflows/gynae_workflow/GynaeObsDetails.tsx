"use client";

import { Badge } from "@/components/ui/badge";
import { Baby, Calendar, Heart, Activity } from "lucide-react";
import type { CarePlanFilters } from "@/lib/types/patient.types";

interface GynaeObsDetailsProps {
  carePlanFilters?: CarePlanFilters;
}

export function GynaeObsDetails({ carePlanFilters }: GynaeObsDetailsProps) {
  // If no data or all fields are null, don't render anything
  if (!carePlanFilters) return null;

  const hasAnyData = Object.values(carePlanFilters).some(
    (value) => value !== null && value !== undefined
  );

  if (!hasAnyData) return null;

  // Helper to format dates (DD-MMM-YYYY)
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    return dateStr; // Already in DD-MMM-YYYY format from API
  };

  // Helper to check if value is valid (not null/undefined)
  const isValid = (value: any) => value !== null && value !== undefined;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[#13538a]">Obstetrics Details</h3>

      {/* Pregnancy Status Badge */}
      {isValid(carePlanFilters.pregnancy_confirmed) && carePlanFilters.pregnancy_confirmed && (
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className="bg-[#13538a]/10 text-[#13538a] hover:bg-[#13538a]/20 flex items-center gap-1.5"
          >
            <Heart className="w-3.5 h-3.5" />
            Pregnancy Confirmed
          </Badge>
        </div>
      )}

      {/* Date Information */}
      <div className="space-y-2 text-sm">
        {isValid(carePlanFilters.lmp) && (
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-[#13538a]" />
              LMP
            </span>
            <span className="font-semibold text-[#13538a]">
              {formatDate(carePlanFilters.lmp)}
            </span>
          </div>
        )}

        {isValid(carePlanFilters.edd) && (
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-[#13538a]" />
              EDD
            </span>
            <span className="font-semibold text-[#13538a]">
              {formatDate(carePlanFilters.edd)}
            </span>
          </div>
        )}

        {isValid(carePlanFilters.emp) && (
          <div className="flex justify-between items-center">
            <span className="flex items-center gap-2 text-slate-600">
              <Activity className="w-3.5 h-3.5 text-[#13538a]" />
              Pregnancy Month
            </span>
            <span className="font-semibold text-[#13538a]">
              {carePlanFilters.emp} {carePlanFilters.emp === 1 ? "month" : "months"}
            </span>
          </div>
        )}
      </div>

      {/* Obstetric History */}
      {(isValid(carePlanFilters.gravida) ||
        isValid(carePlanFilters.para) ||
        isValid(carePlanFilters.live) ||
        isValid(carePlanFilters.abortion) ||
        isValid(carePlanFilters.death)) && (
        <div>
          <h4 className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
            <Baby className="w-3.5 h-3.5 text-[#13538a]" />
            Obstetric History
          </h4>
          <div className="flex flex-wrap gap-2">
            {isValid(carePlanFilters.gravida) && (
              <Badge variant="outline" className="text-xs border-[#13538a] text-[#13538a]">
                G: {carePlanFilters.gravida}
              </Badge>
            )}
            {isValid(carePlanFilters.para) && (
              <Badge variant="outline" className="text-xs border-[#13538a] text-[#13538a]">
                P: {carePlanFilters.para}
              </Badge>
            )}
            {isValid(carePlanFilters.live) && (
              <Badge variant="outline" className="text-xs border-[#13538a] text-[#13538a]">
                L: {carePlanFilters.live}
              </Badge>
            )}
            {isValid(carePlanFilters.abortion) && (
              <Badge variant="outline" className="text-xs border-[#13538a] text-[#13538a]">
                A: {carePlanFilters.abortion}
              </Badge>
            )}
            {isValid(carePlanFilters.death) && carePlanFilters.death > 0 && (
              <Badge variant="outline" className="text-xs border-[#13538a] text-[#13538a]">
                D: {carePlanFilters.death}
              </Badge>
            )}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">
            G=Gravida, P=Para, L=Live, A=Abortion, D=Death
          </p>
        </div>
      )}
    </div>
  );
}
