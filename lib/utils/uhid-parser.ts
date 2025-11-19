/**
 * UHID Parser Utility
 * Parses UHID values based on verification field configuration
 * UHID format follows underscore-separated pattern based on verification_fields order
 */

import type { WorkflowFormField } from "@/lib/types/auth.types";

/**
 * Parse UHID string into individual field values based on verification fields config
 * @param uhid - The UHID string to parse (e.g., "38_female_9177776698")
 * @param verificationFields - Array of verification field configs defining the order
 * @returns Object mapping field keys to their parsed values
 */
export function parseUhid(
  uhid: string,
  verificationFields: WorkflowFormField[]
): Record<string, string> {
  const parsed: Record<string, string> = {};

  if (!uhid || !verificationFields || verificationFields.length === 0) {
    return parsed;
  }

  // Split UHID by underscore
  const parts = uhid.split("_");

  // Map each part to its corresponding verification field
  verificationFields.forEach((field, index) => {
    if (index < parts.length && parts[index]) {
      let value = parts[index];

      // Convert gender field to uppercase
      if (field.field_key === 'gender') {
        value = value.toUpperCase();
      }

      parsed[field.field_key] = value;
    }
  });

  return parsed;
}

/**
 * Compare two UHID values and return which fields changed
 * @param oldUhid - Original UHID value
 * @param newUhid - New UHID value
 * @param verificationFields - Array of verification field configs
 * @returns Object with changed field keys and their new values
 */
export function getUhidChanges(
  oldUhid: string,
  newUhid: string,
  verificationFields: WorkflowFormField[]
): Record<string, string> {
  const oldParsed = parseUhid(oldUhid, verificationFields);
  const newParsed = parseUhid(newUhid, verificationFields);

  const changes: Record<string, string> = {};

  // Find fields that changed
  Object.keys(newParsed).forEach((key) => {
    if (oldParsed[key] !== newParsed[key]) {
      changes[key] = newParsed[key];
    }
  });

  return changes;
}

/**
 * Get all verification field values from UHID (for including in payload)
 * @param uhid - The UHID string to parse
 * @param verificationFields - Array of verification field configs
 * @returns Object with all verification field keys and values from UHID
 */
export function getAllVerificationFieldsFromUhid(
  uhid: string,
  verificationFields: WorkflowFormField[]
): Record<string, string> {
  return parseUhid(uhid, verificationFields);
}
