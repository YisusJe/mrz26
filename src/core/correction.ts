import { FILLER } from "./charset";
import { computeCheckDigit } from "./checkDigit";

export type CorrectionMode = "numeric" | "alphanumeric";

/** Letter → digit confusions common in OCR/AI output. */
const NUMERIC_FIX: Record<string, string> = {
  O: "0",
  Q: "0",
  D: "0",
  I: "1",
  L: "1",
  Z: "2",
  S: "5",
  G: "6",
  B: "8",
  A: "4",
  T: "7",
};

/** Digit → letter confusions (inverse of NUMERIC_FIX). */
const ALPHA_FIX: Record<string, string> = {
  "0": "O",
  "1": "I",
  "2": "Z",
  "5": "S",
  "6": "G",
  "8": "B",
  "4": "A",
  "7": "T",
};

const digitValue = (checkChar: string): number | null => {
  if (checkChar === FILLER) return 0;
  if (/^\d$/.test(checkChar)) return Number(checkChar);
  return null;
};

const candidatesFor = (char: string, mode: CorrectionMode): string[] => {
  const out = [char];
  if (mode === "numeric") {
    const fix = NUMERIC_FIX[char];
    if (fix && fix !== char) out.push(fix);
    return out;
  }
  const numeric = NUMERIC_FIX[char];
  const alpha = ALPHA_FIX[char];
  if (numeric && numeric !== char) out.push(numeric);
  if (alpha && alpha !== char) out.push(alpha);
  return out;
};

const combinations = (items: number[], size: number): number[][] => {
  const result: number[][] = [];
  const walk = (start: number, combo: number[]): void => {
    if (combo.length === size) {
      result.push([...combo]);
      return;
    }
    for (let i = start; i < items.length; i++) {
      combo.push(items[i] as number);
      walk(i + 1, combo);
      combo.pop();
    }
  };
  walk(0, []);
  return result;
};

const applyCandidates = (data: string, indices: number[], mode: CorrectionMode): string[] => {
  const optionsPerIndex = indices.map((i) =>
    candidatesFor(data[i] as string, mode).filter((candidate) => candidate !== data[i]),
  );
  const results: string[] = [];
  const build = (depth: number, current: string): void => {
    if (depth === indices.length) {
      results.push(current);
      return;
    }
    const idx = indices[depth] as number;
    for (const option of optionsPerIndex[depth] as string[]) {
      build(depth + 1, current.slice(0, idx) + option + current.slice(idx + 1));
    }
  };
  build(0, data);
  return results;
};

/**
 * Try to repair `data` (using bounded OCR substitutions) so its computed check
 * digit equals `checkChar`. Returns the corrected segment, or `null` if no fix
 * within `maxEdits` substitutions satisfies the check digit.
 */
export const correctSegment = (
  data: string,
  checkChar: string,
  mode: CorrectionMode,
  maxEdits = 2,
): string | null => {
  const target = digitValue(checkChar);
  if (target === null) return null;
  if (computeCheckDigit(data) === target) return data;

  const positions: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (candidatesFor(data[i] as string, mode).length > 1) positions.push(i);
  }

  const maxCombo = Math.min(maxEdits, positions.length);
  for (let edits = 1; edits <= maxCombo; edits++) {
    for (const indices of combinations(positions, edits)) {
      for (const candidate of applyCandidates(data, indices, mode)) {
        if (computeCheckDigit(candidate) === target) return candidate;
      }
    }
  }
  return null;
};
