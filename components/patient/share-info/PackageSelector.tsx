"use client";

import { cn } from "@/lib/utils";
import type { PackageType } from "./templates";
import { PACKAGE_CONFIG } from "./templates";
import { Sparkles } from "lucide-react";

interface PackageSelectorProps {
  selectedPackage: PackageType;
  onSelectPackage: (type: PackageType) => void;
}

const PACKAGE_OPTIONS: {
  id: PackageType;
  title: string;
  description: string;
}[] = [
  {
    id: "all",
    title: "All Packages",
    description: "Showcase Baby Bud, Sprout and Bloom together",
  },
  ...Object.entries(PACKAGE_CONFIG).map(([key, config]) => ({
    id: key as PackageType,
    title: config.name,
    description: `Highlight the ${config.name} benefits and services`,
  })),
];

export function PackageSelector({
  selectedPackage,
  onSelectPackage,
}: PackageSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-pink-500" />
        <div>
          <p className="text-sm font-medium text-slate-900">Template Focus</p>
          <p className="text-xs text-slate-500">
            Choose which package collection to highlight
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {PACKAGE_OPTIONS.map((option) => (
          <button
            type="button"
            key={option.id}
            onClick={() => onSelectPackage(option.id)}
            className={cn(
              "rounded-2xl border-2 p-4 text-left transition-all",
              "hover:border-pink-400 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-200",
              selectedPackage === option.id
                ? "border-pink-500 bg-pink-50/60 shadow-inner"
                : "border-slate-100 bg-white"
            )}
          >
            <p className="text-sm font-semibold text-slate-900">
              {option.title}
            </p>
            <p className="mt-1 text-xs text-slate-500">{option.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

