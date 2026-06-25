export const FILLER = "<";

/**
 * Numeric value of an MRZ character per ICAO 9303:
 * `0-9` → 0-9, `A-Z` → 10-35, filler `<` → 0. Returns `NaN` for anything else.
 */
export const charValue = (char: string): number => {
  if (char === FILLER) return 0;
  const code = char.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48;
  if (code >= 65 && code <= 90) return code - 55;
  return Number.NaN;
};

export const isValidMrzChar = (char: string): boolean => !Number.isNaN(charValue(char));
