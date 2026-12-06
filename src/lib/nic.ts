/**
 * Sri Lankan National Identity Card (NIC) validation, decoding, and PII masking utilities.
 * Supports legacy 10-character format (9 digits + V/X) and modern 12-digit format.
 */

const OLD_NIC_REGEX = /^\d{9}[vVxX]$/;
const NEW_NIC_REGEX = /^\d{12}$/;

export function normalizeNic(raw: string): string {
  return raw.replace(/[\s-]/g, "").toUpperCase();
}

export function isValidSriLankanNic(raw: string): boolean {
  const cleaned = normalizeNic(raw);
  return OLD_NIC_REGEX.test(cleaned) || NEW_NIC_REGEX.test(cleaned);
}

export interface DecodedNicInfo {
  valid: boolean;
  birthYear?: number;
  gender?: "male" | "female";
  ageApprox?: number;
}

/**
 * Decodes birth year and gender from a valid Sri Lankan NIC.
 * In Sri Lanka, day-of-year >= 500 indicates female; < 500 indicates male.
 */
export function decodeSriLankanNic(raw: string): DecodedNicInfo {
  const cleaned = normalizeNic(raw);
  if (!isValidSriLankanNic(cleaned)) {
    return { valid: false };
  }

  let birthYear: number;
  let dayCode: number;

  if (OLD_NIC_REGEX.test(cleaned)) {
    birthYear = 1900 + Number(cleaned.slice(0, 2));
    dayCode = Number(cleaned.slice(2, 5));
  } else {
    birthYear = Number(cleaned.slice(0, 4));
    dayCode = Number(cleaned.slice(4, 7));
  }

  const gender: "male" | "female" = dayCode >= 500 ? "female" : "male";
  const currentYear = new Date().getFullYear();
  return {
    valid: true,
    birthYear,
    gender,
    ageApprox: currentYear - birthYear,
  };
}

/**
 * Masks an NIC for Responsible AI logging/telemetry so full IDs are never logged.
 */
export function maskNic(raw: string): string {
  const cleaned = normalizeNic(raw);
  if (cleaned.length < 6) return "****";
  return `${cleaned.slice(0, 4)}****${cleaned.slice(-3)}`;
}

/**
 * Masks a phone number or NIC snippet for safe diagnostic logging.
 */
export function maskPiiText(text: string): string {
  return text
    .replace(/\b\d{9}[vVxX]\b/g, "[NIC-REDACTED]")
    .replace(/\b\d{12}\b/g, "[NIC-REDACTED]")
    .replace(/\b0\d{9}\b/g, "[PHONE-REDACTED]");
}
