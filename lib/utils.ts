import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function getCookie(name: string) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift();
  return null; // cookie not found
}

/**
 * Formats a date string or Date object to dd-mmm-yyyy format
 * @param date - Date string, Date object, or timestamp
 * @returns Formatted date string in dd-mmm-yyyy format, or "-" if invalid
 */
export function formatDateDDMMMYYYY(date: string | Date | number | undefined | null): string {
  if (!date) return "-";

  try {
    let dateObj: Date;

    if (typeof date === "string") {
      // Handle timestamp strings or date strings
      const trimmed = date.trim();
      if (!trimmed || trimmed === "-") return "-";
      dateObj = new Date(trimmed);
    } else if (typeof date === "number") {
      // Handle timestamps
      dateObj = new Date(date);
    } else if (date instanceof Date) {
      dateObj = date;
    } else {
      return "-";
    }

    // Check if date is valid
    if (isNaN(dateObj.getTime())) return "-";

    const day = String(dateObj.getDate()).padStart(2, "0");
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const month = monthNames[dateObj.getMonth()];
    const year = dateObj.getFullYear();

    return `${day}-${month}-${year}`;
  } catch (error) {
    return "-";
  }
}
