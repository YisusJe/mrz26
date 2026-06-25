import { describe, expect, it } from "vitest";
import { correctSegment } from "../src/core/correction";
import { parse } from "../src/parse";

const CLEAN = [
  "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
  "L898902C36UTO7408122F1204159ZE184226B<<<<<10",
];

describe("correctSegment", () => {
  it("returns the input untouched when the check digit already matches", () => {
    expect(correctSegment("740812", "2", "numeric")).toBe("740812");
  });

  it("repairs a single O→0 substitution in a numeric segment", () => {
    expect(correctSegment("74O812", "2", "numeric")).toBe("740812");
  });

  it("returns null when no bounded correction satisfies the check digit", () => {
    expect(correctSegment("999999", "0", "numeric")).toBeNull();
  });
});

describe("parse with errorCorrection", () => {
  it("does not mark a clean record as corrected", () => {
    const result = parse(CLEAN, { errorCorrection: true });
    expect(result.valid).toBe(true);
    expect(result.corrected).toBe(false);
  });

  it("repairs a single OCR substitution in the birth date", () => {
    const dirty = [
      "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO74O8122F1204159ZE184226B<<<<<10",
    ];
    const result = parse(dirty, { errorCorrection: true });
    expect(result.corrected).toBe(true);
    expect(result.valid).toBe(true);
    expect(result.fields.birthDate.value).toBe("1974-08-12");
  });
});
