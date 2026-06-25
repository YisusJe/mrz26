import { describe, expect, it } from "vitest";
import { charValue } from "../src/core/charset";
import { computeCheckDigit, validateCheckDigit } from "../src/core/checkDigit";

describe("charValue", () => {
  it("maps digits, letters and filler per ICAO 9303", () => {
    expect(charValue("0")).toBe(0);
    expect(charValue("9")).toBe(9);
    expect(charValue("A")).toBe(10);
    expect(charValue("Z")).toBe(35);
    expect(charValue("<")).toBe(0);
  });

  it("returns NaN for invalid characters", () => {
    expect(Number.isNaN(charValue("@"))).toBe(true);
    expect(Number.isNaN(charValue(" "))).toBe(true);
  });
});

describe("computeCheckDigit", () => {
  it("computes the check digit for a document number", () => {
    expect(computeCheckDigit("L898902C3")).toBe(6);
  });

  it("computes the check digit for dates", () => {
    expect(computeCheckDigit("740812")).toBe(2);
    expect(computeCheckDigit("120415")).toBe(9);
  });

  it("treats an all-filler segment as zero", () => {
    expect(computeCheckDigit("<<<<<<<<<<<<<<")).toBe(0);
  });

  it("returns NaN when the segment has an invalid character", () => {
    expect(Number.isNaN(computeCheckDigit("12 45"))).toBe(true);
  });
});

describe("validateCheckDigit", () => {
  it("accepts a correct check digit", () => {
    expect(validateCheckDigit("L898902C3", "6")).toBe(true);
  });

  it("rejects an incorrect check digit", () => {
    expect(validateCheckDigit("L898902C3", "5")).toBe(false);
  });

  it("accepts a filler check digit for an empty field", () => {
    expect(validateCheckDigit("<<<<<<<<<<<<<<", "<")).toBe(true);
  });

  it("rejects a filler check digit for a non-empty field", () => {
    expect(validateCheckDigit("740812", "<")).toBe(false);
  });
});
