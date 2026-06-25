import { validateCheckDigit } from "../core/checkDigit";
import { type CorrectionMode, correctSegment } from "../core/correction";
import { parseMrzDate, parseNames, parseSex, stripFiller } from "../core/fields";
import type { FieldResult, ParseResult, Sex, ValidationDetail } from "../types";

export const TD3_LINE_LENGTH = 44;

const makeField = <T>(
  value: T | null,
  raw: string,
  line: number,
  start: number,
  end: number,
  valid = true,
): FieldResult<T> => ({ value, raw, valid, start, end, line });

/** Parse a normalized TD3 (passport) MRZ: two lines of 44 characters. */
export const parseTd3 = (lines: string[]): ParseResult => {
  const line1 = lines[0] ?? "";
  const line2 = lines[1] ?? "";

  const documentTypeRaw = line1.slice(0, 2);
  const issuingStateRaw = line1.slice(2, 5);
  const nameRaw = line1.slice(5, 44);

  const documentNumberRaw = line2.slice(0, 9);
  const documentNumberCheck = line2.charAt(9);
  const nationalityRaw = line2.slice(10, 13);
  const birthRaw = line2.slice(13, 19);
  const birthCheck = line2.charAt(19);
  const sexRaw = line2.charAt(20);
  const expirationRaw = line2.slice(21, 27);
  const expirationCheck = line2.charAt(27);
  const personalRaw = line2.slice(28, 42);
  const personalCheck = line2.charAt(42);
  const compositeCheck = line2.charAt(43);

  const documentNumberValid = validateCheckDigit(documentNumberRaw, documentNumberCheck);
  const birthValid = validateCheckDigit(birthRaw, birthCheck);
  const expirationValid = validateCheckDigit(expirationRaw, expirationCheck);
  const personalValid = validateCheckDigit(personalRaw, personalCheck);

  const compositeData =
    line2.slice(0, 10) + line2.slice(13, 20) + line2.slice(21, 28) + line2.slice(28, 43);
  const compositeValid = validateCheckDigit(compositeData, compositeCheck);

  const { lastName, firstName } = parseNames(nameRaw);
  const sex: Sex = parseSex(sexRaw);
  const birthDate = parseMrzDate(birthRaw, "birth");
  const expirationDate = parseMrzDate(expirationRaw, "expiration");

  const details: ValidationDetail[] = [
    { field: "documentNumber", valid: documentNumberValid },
    { field: "birthDate", valid: birthValid },
    { field: "expirationDate", valid: expirationValid },
    { field: "personalNumber", valid: personalValid },
    { field: "composite", valid: compositeValid },
  ];

  const valid =
    documentNumberValid && birthValid && expirationValid && personalValid && compositeValid;

  return {
    format: "TD3",
    valid,
    corrected: false,
    lines: [line1, line2],
    details,
    fields: {
      documentType: makeField(stripFiller(documentTypeRaw) || null, documentTypeRaw, 1, 0, 2),
      issuingState: makeField(stripFiller(issuingStateRaw) || null, issuingStateRaw, 1, 2, 5),
      lastName: makeField(lastName || null, nameRaw, 1, 5, 44),
      firstName: makeField(firstName || null, nameRaw, 1, 5, 44),
      documentNumber: makeField(
        stripFiller(documentNumberRaw) || null,
        documentNumberRaw,
        2,
        0,
        9,
        documentNumberValid,
      ),
      nationality: makeField(stripFiller(nationalityRaw) || null, nationalityRaw, 2, 10, 13),
      birthDate: makeField(birthDate, birthRaw, 2, 13, 19, birthValid),
      sex: makeField<Sex>(sex, sexRaw, 2, 20, 21),
      expirationDate: makeField(expirationDate, expirationRaw, 2, 21, 27, expirationValid),
      personalNumber: makeField(
        stripFiller(personalRaw) || null,
        personalRaw,
        2,
        28,
        42,
        personalValid,
      ),
    },
  };
};

interface Segment {
  start: number;
  end: number;
  check: number;
  mode: CorrectionMode;
}

const TD3_SEGMENTS: Segment[] = [
  { start: 0, end: 9, check: 9, mode: "alphanumeric" },
  { start: 13, end: 19, check: 19, mode: "numeric" },
  { start: 21, end: 27, check: 27, mode: "numeric" },
  { start: 28, end: 42, check: 42, mode: "alphanumeric" },
];

/** Attempt to repair OCR substitutions in the data segments of a TD3 MRZ. */
export const correctTd3 = (lines: string[]): string[] => {
  const line1 = lines[0] ?? "";
  let line2 = lines[1] ?? "";
  if (line2.length !== TD3_LINE_LENGTH) return [line1, line2];

  for (const segment of TD3_SEGMENTS) {
    const data = line2.slice(segment.start, segment.end);
    const checkChar = line2.charAt(segment.check);
    const corrected = correctSegment(data, checkChar, segment.mode);
    if (corrected && corrected !== data) {
      line2 = line2.slice(0, segment.start) + corrected + line2.slice(segment.end);
    }
  }

  return [line1, line2];
};
