export type MrzFormat = "TD1" | "TD2" | "TD3" | "MRV-A" | "MRV-B";

export type Sex = "male" | "female" | "nonspecified";

/** A single parsed MRZ field with its raw slice and validation status. */
export interface FieldResult<T = string> {
  /** Parsed and normalized value, or `null` when the field is empty/unparseable. */
  value: T | null;
  /** Raw characters as they appear in the MRZ (including filler `<`). */
  raw: string;
  /** `true` when the field passes its check digit (fields without a check digit are always `true`). */
  valid: boolean;
  /** Zero-based start offset within its line. */
  start: number;
  /** Zero-based end offset (exclusive) within its line. */
  end: number;
  /** One-based line number the field belongs to. */
  line: number;
}

export interface Td3Fields {
  documentType: FieldResult;
  issuingState: FieldResult;
  documentNumber: FieldResult;
  lastName: FieldResult;
  firstName: FieldResult;
  nationality: FieldResult;
  birthDate: FieldResult<string>;
  sex: FieldResult<Sex>;
  expirationDate: FieldResult<string>;
  personalNumber: FieldResult;
}

export interface ValidationDetail {
  field: string;
  valid: boolean;
  message?: string;
}

export interface ParseResult {
  format: MrzFormat;
  /** `true` when every check digit (including the composite) is valid. */
  valid: boolean;
  /** `true` when error correction was enabled and changed the input. */
  corrected: boolean;
  fields: Td3Fields;
  /** The (possibly corrected) lines that were parsed. */
  lines: string[];
  details: ValidationDetail[];
}

export interface ParseOptions {
  /** Attempt to repair common OCR/AI substitutions (O↔0, I↔1, ...) to satisfy check digits. */
  errorCorrection?: boolean;
  /** Force a specific format instead of auto-detecting it. */
  format?: MrzFormat;
}
