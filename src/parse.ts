import { UnsupportedFormatError } from "./errors";
import { correctTd3, parseTd3, TD3_LINE_LENGTH } from "./formats/td3";
import type { MrzFormat, ParseOptions, ParseResult } from "./types";

const normalizeLines = (input: string | string[]): string[] => {
  const raw = Array.isArray(input) ? input : input.split(/\r?\n/);
  return raw
    .map((line) => line.replace(/\s+/g, "").toUpperCase())
    .filter((line) => line.length > 0);
};

const detectFormat = (lines: string[]): MrzFormat => {
  if (lines.length === 2 && lines.every((line) => line.length === TD3_LINE_LENGTH)) {
    return lines[0]?.startsWith("V") ? "MRV-A" : "TD3";
  }
  if (lines.length === 3 && lines.every((line) => line.length === 30)) return "TD1";
  if (lines.length === 2 && lines.every((line) => line.length === 36)) {
    return lines[0]?.startsWith("V") ? "MRV-B" : "TD2";
  }
  throw new UnsupportedFormatError(`could not detect format from ${lines.length} line(s)`);
};

/**
 * Parse and validate an MRZ. Accepts a single string (with line breaks) or an
 * array of lines. Currently implements the TD3 (passport) format.
 *
 * @throws {UnsupportedFormatError} when the input is not a supported/implemented format.
 */
export const parse = (input: string | string[], options: ParseOptions = {}): ParseResult => {
  const lines = normalizeLines(input);
  const format = options.format ?? detectFormat(lines);

  if (format !== "TD3") {
    throw new UnsupportedFormatError(`${format} (only TD3 is implemented in this version)`);
  }

  if (lines.length !== 2 || lines.some((line) => line.length !== TD3_LINE_LENGTH)) {
    throw new UnsupportedFormatError("TD3 requires two lines of 44 characters");
  }

  if (options.errorCorrection) {
    const corrected = correctTd3(lines);
    const result = parseTd3(corrected);
    result.corrected = corrected[0] !== lines[0] || corrected[1] !== lines[1];
    return result;
  }

  return parseTd3(lines);
};
