import { computeCheckDigit } from "./core/checkDigit";
import type { Sex } from "./types";

export interface MrzInput {
  /** Document type code, default `"P"` (passport). */
  documentType?: string;
  /** 3-letter issuing state/organization code. */
  issuingState: string;
  /** Primary identifier (surname). */
  lastName: string;
  /** Secondary identifier (given names). */
  firstName: string;
  documentNumber: string;
  /** 3-letter nationality code. */
  nationality: string;
  /** `YYMMDD` or ISO `YYYY-MM-DD`. */
  birthDate: string;
  sex: "M" | "F" | "<" | Sex;
  /** `YYMMDD` or ISO `YYYY-MM-DD`. */
  expirationDate: string;
  personalNumber?: string;
}

const sanitize = (value: string): string => value.toUpperCase().replace(/[^A-Z0-9]/g, "<");

const pad = (value: string, length: number): string =>
  sanitize(value).slice(0, length).padEnd(length, "<");

const toYyMmDd = (value: string): string => {
  if (/^\d{6}$/.test(value)) return value;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match) return `${match[1].slice(2)}${match[2]}${match[3]}`;
  throw new Error(`Invalid date (expected YYMMDD or YYYY-MM-DD): ${value}`);
};

const sexChar = (sex: MrzInput["sex"]): string => {
  if (sex === "M" || sex === "male") return "M";
  if (sex === "F" || sex === "female") return "F";
  return "<";
};

const formatName = (lastName: string, firstName: string, length: number): string =>
  `${sanitize(lastName)}<<${sanitize(firstName)}`.slice(0, length).padEnd(length, "<");

/**
 * Build a valid TD3 MRZ (two 44-character lines) from structured data,
 * computing every check digit. Useful for fixtures and round-trip testing.
 */
export const createMRZ = (data: MrzInput): string[] => {
  const documentType = (data.documentType ?? "P").toUpperCase().slice(0, 2).padEnd(2, "<");
  const issuingState = pad(data.issuingState, 3);
  const name = formatName(data.lastName, data.firstName, 39);
  const line1 = `${documentType}${issuingState}${name}`;

  const documentNumber = pad(data.documentNumber, 9);
  const documentNumberCheck = computeCheckDigit(documentNumber);
  const nationality = pad(data.nationality, 3);
  const birth = toYyMmDd(data.birthDate);
  const birthCheck = computeCheckDigit(birth);
  const sex = sexChar(data.sex);
  const expiration = toYyMmDd(data.expirationDate);
  const expirationCheck = computeCheckDigit(expiration);
  const personalNumber = pad(data.personalNumber ?? "", 14);
  const personalCheck = computeCheckDigit(personalNumber);

  const compositeData =
    `${documentNumber}${documentNumberCheck}${birth}${birthCheck}` +
    `${expiration}${expirationCheck}${personalNumber}${personalCheck}`;
  const compositeCheck = computeCheckDigit(compositeData);

  const line2 =
    `${documentNumber}${documentNumberCheck}${nationality}${birth}${birthCheck}` +
    `${sex}${expiration}${expirationCheck}${personalNumber}${personalCheck}${compositeCheck}`;

  return [line1, line2];
};
