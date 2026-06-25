import type { Sex } from "../types";

/** Remove filler characters and surrounding whitespace from a raw field. */
export const stripFiller = (raw: string): string => raw.replace(/</g, "").trim();

/**
 * Split an ICAO name field into primary (surname) and secondary (given names)
 * identifiers. The two are separated by `<<`; single `<` act as spaces.
 */
export const parseNames = (field: string): { lastName: string; firstName: string } => {
  const separatorIndex = field.indexOf("<<");
  const primary = separatorIndex === -1 ? field : field.slice(0, separatorIndex);
  const secondary = separatorIndex === -1 ? "" : field.slice(separatorIndex + 2);
  const clean = (value: string): string => value.replace(/</g, " ").replace(/\s+/g, " ").trim();
  return { lastName: clean(primary), firstName: clean(secondary) };
};

export const parseSex = (raw: string): Sex => {
  if (raw === "M") return "male";
  if (raw === "F") return "female";
  return "nonspecified";
};

/**
 * Parse a `YYMMDD` MRZ date into an ISO `YYYY-MM-DD` string.
 * Birth dates use a pivot against the current year; expiration dates assume the 2000s.
 * Returns `null` when the segment is not a plausible date.
 */
export const parseMrzDate = (raw: string, kind: "birth" | "expiration"): string | null => {
  if (!/^\d{6}$/.test(raw)) return null;
  const yy = Number(raw.slice(0, 2));
  const month = Number(raw.slice(2, 4));
  const day = Number(raw.slice(4, 6));
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const currentYy = new Date().getUTCFullYear() % 100;
  const century = kind === "birth" ? (yy <= currentYy ? 2000 : 1900) : 2000;
  const year = century + yy;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};
