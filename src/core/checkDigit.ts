import { charValue, FILLER } from "./charset";

const WEIGHTS = [7, 3, 1] as const;

/**
 * Compute the ICAO 9303 check digit for an MRZ data segment using the
 * cyclic `7, 3, 1` weighting. Returns `NaN` if the segment contains an
 * invalid character.
 */
export const computeCheckDigit = (data: string): number => {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const value = charValue(data[i]);
    if (Number.isNaN(value)) return Number.NaN;
    sum += value * WEIGHTS[i % 3];
  }
  return sum % 10;
};

/**
 * Validate that `checkChar` is the correct check digit for `data`.
 * A filler `<` check is accepted only when the computed digit is 0 (empty field).
 */
export const validateCheckDigit = (data: string, checkChar: string): boolean => {
  const computed = computeCheckDigit(data);
  if (Number.isNaN(computed)) return false;
  if (checkChar === FILLER) return computed === 0;
  if (!/^\d$/.test(checkChar)) return false;
  return computed === Number(checkChar);
};
