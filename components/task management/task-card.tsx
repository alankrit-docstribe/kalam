"use client";

import type React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type TaskCardProps = {
  name: string;
  badges: { text: string }[];
  phone?: string;
  tasks?: string;
  doctor: string;
  date: string;
  timeAgo: string;
  bookmarked?: boolean;
  onBookmark?: () => void;
  patientId?: string;
  is_verified?: boolean;
  activeStatusTab?: string;
  agentWorkedStatus?: string;
};

const toTitleCase = (str: string) => {
  if (!str) return str;
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function TaskCard(props: TaskCardProps) {
  const router = useRouter();
  const {
    name,
    badges,
    doctor,
    date,
    timeAgo,
    bookmarked = false,
    onBookmark,
    patientId,
    is_verified = false,
    activeStatusTab,
    agentWorkedStatus,
  } = props;

  // Filter out risk badges
  const filteredBadges = badges.filter((b) => {
    const lowerText = b.text.toLowerCase();
    return !lowerText.includes("risk");
  });

  // Check if this is "todays" or "pending" bucket
  const bucketUpper = activeStatusTab?.toUpperCase() || "";
  const showAgentWorkedStatus =
    (bucketUpper === "TODAYS" || bucketUpper === "PENDING") &&
    agentWorkedStatus;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on action buttons
    const target = e.target as HTMLElement;
    if (target.closest("button")) {
      return;
    }
    if (patientId) {
      router.push(`/patient/${patientId}`);
    }
  };

  return (
    <Card
      onClick={handleCardClick}
      className="shadow-sm hover:shadow-md transition-shadow border border-gray-200 bg-white py-0 cursor-pointer"
    >
      <CardContent className="px-2 sm:px-4 py-2 sm:py-4">
        <div className="flex flex-col gap-1 p-0">
          {/* Top row: Status badges and time */}
          <div className="flex items-start justify-between mx-2">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1">
              {filteredBadges.map((b, i) => {
                const getBadgeStyle = (text: string) => {
                  const lowerText = text.toLowerCase();
                  if (lowerText.includes("new")) {
                    return "bg-blue-100 text-blue-700";
                  }
                  if (
                    lowerText.includes("not worked") ||
                    lowerText.includes("not connected")
                  ) {
                    return "bg-red-100 text-red-700";
                  }
                  if (lowerText.includes("high risk")) {
                    return "bg-red-100 text-red-700";
                  }
                  if (
                    lowerText.includes("high") &&
                    !lowerText.includes("risk")
                  ) {
                    return "bg-red-100 text-red-700";
                  }
                  if (lowerText.includes("rising risk")) {
                    return "bg-orange-100 text-orange-700";
                  }
                  if (lowerText.includes("medium risk")) {
                    return "bg-yellow-100 text-yellow-800";
                  }
                  if (lowerText.includes("low risk")) {
                    return "bg-green-100 text-green-700";
                  }
                  if (lowerText === "worked") {
                    return "bg-green-100 text-green-700";
                  }
                  if (lowerText.includes("tasks:")) {
                    return "bg-blue-100 text-blue-700";
                  }
                  return "bg-gray-100 text-gray-700";
                };

                return (
                  <span
                    key={i}
                    className={cn(
                      "px-1.5 sm:px-1.5 py-0.5 inline-flex items-center rounded-md text-[11px] sm:text-[10px] font-medium ",
                      getBadgeStyle(b.text)
                    )}
                  >
                    {b.text}
                  </span>
                );
              })}
              {is_verified && (
                <span
                  className={cn(
                    "px-1.5 sm:px-1.5 py-0.5 inline-flex items-center rounded-md text-[11px] sm:text-[10px] font-medium",
                    "bg-green-100 text-green-700"
                  )}
                >
                  Verified
                </span>
              )}
              {showAgentWorkedStatus && (
                <span
                  className={cn(
                    "px-1.5 sm:px-1.5 py-0.5 inline-flex items-center rounded-md text-[11px] sm:text-[10px] font-medium border",
                    agentWorkedStatus?.toLowerCase() === "worked"
                      ? "bg-green-100 text-green-700 border-green-300"
                      : "bg-blue-100 text-blue-700 border-blue-300"
                  )}
                >
                  {toTitleCase(agentWorkedStatus.replace(/_/g, " "))}
                </span>
              )}
            </div>

            {/* Time - parallel to chips */}
            {timeAgo && (
              <div className="text-[11px] sm:text-[10px] text-gray-500 shrink-0">
                {timeAgo}
              </div>
            )}
          </div>

          {/* Bottom row: Patient info and action buttons */}
          <div className="flex items-center justify-between mx-2 sm:gap-2">
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              {/* Patient name */}
              <h3 className="font-semibold text-[14px] sm:text-[13px] text-gray-900 leading-tight">
                {name}
              </h3>
              {/* Doctor and Date info */}
              <div className="text-[12px] sm:text-[10px] text-gray-600 leading-tight">
                {date}
              </div>
            </div>

            {/* Action buttons - parallel to patient info */}
            <div className="flex items-center gap-1 sm:gap-1 shrink-0">
              <IconCall phone={props.phone} />
              {/* <IconBookmark active={bookmarked} onClick={onBookmark} /> */}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

//

function IconCall({ phone }: { phone?: string; size?: number }) {
  const handleCall = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  return (
    <button
      aria-label="Call"
      onClick={handleCall}
      disabled={!phone}
      className="rounded-full bg-white hover:bg-gray-50 p-1.5 sm:p-1 transition-colors border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <svg
        className="w-5 h-5 sm:w-4 sm:h-4"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M6.62 10.79a15.09 15.09 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V21a1 1 0 0 1-1 1C11.85 22 2 12.15 2 1a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z" />
      </svg>
    </button>
  );
}

function IconBookmark({
  active,
  onClick,
}: {
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label="Bookmark"
      onClick={onClick}
      className={cn(
        "rounded-full p-1.5 sm:p-1 transition-colors border",
        active
          ? "bg-blue-50 text-blue-600 border-blue-200"
          : "bg-white border-gray-300 text-gray-600 hover:bg-gray-50"
      )}
    >
      <svg
        className="w-5 h-5 sm:w-4 sm:h-4"
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}

// removed unused icon helpers
