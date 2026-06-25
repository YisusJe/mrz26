import { describe, expect, it } from "vitest";
import { validateCheckDigit } from "../src/core/checkDigit";
import { correctSegment } from "../src/core/correction";
import { parseMrzDate, parseSex } from "../src/core/fields";
import { createMRZ } from "../src/createMRZ";
import { UnsupportedFormatError } from "../src/errors";
import { correctTd3, parseTd3 } from "../src/formats/td3";
import { parse } from "../src/parse";

describe("parse - format detection", () => {
  it("rejects an unimplemented TD1 (3x30) layout", () => {
    const td1 = [
      "I<UTOD231458907<<<<<<<<<<<<<<<",
      "7408122F1204159UTO<<<<<<<<<<<6",
      "ERIKSSON<<ANNA<MARIA<<<<<<<<<<",
    ];
    expect(() => parse(td1)).toThrow(UnsupportedFormatError);
  });

  it("rejects an unimplemented TD2 (2x36) layout", () => {
    const td2 = ["I<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<", "D231458907UTO7408122F1204159<<<<<<<6"];
    expect(() => parse(td2)).toThrow(UnsupportedFormatError);
  });

  it("rejects a visa (MRV-A) layout starting with V", () => {
    const mrvA = [
      "V<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO7408122F1204159ZE184226B<<<<<10",
    ];
    expect(() => parse(mrvA)).toThrow(UnsupportedFormatError);
  });

  it("rejects when a forced TD3 format does not match the line length", () => {
    expect(() => parse(["TOOSHORT", "ALSOSHORT"], { format: "TD3" })).toThrow(
      UnsupportedFormatError,
    );
  });
});

describe("parseTd3 - defensive parsing", () => {
  it("does not throw when given fewer lines than expected", () => {
    const result = parseTd3(["P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<"]);
    expect(result.valid).toBe(false);
  });
});

describe("correctTd3 - guard", () => {
  it("returns the input unchanged when line 2 has the wrong length", () => {
    const lines = ["P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<", "SHORT"];
    expect(correctTd3(lines)).toEqual(lines);
  });
});

describe("validateCheckDigit - branches", () => {
  it("rejects a non-digit, non-filler check character", () => {
    expect(validateCheckDigit("740812", "X")).toBe(false);
  });

  it("rejects data containing an invalid character", () => {
    expect(validateCheckDigit("74 812", "2")).toBe(false);
  });
});

describe("parseMrzDate - branches", () => {
  it("returns null for a non 6-digit segment", () => {
    expect(parseMrzDate("74081", "birth")).toBeNull();
    expect(parseMrzDate("7408AB", "birth")).toBeNull();
  });

  it("returns null for an out-of-range month or day", () => {
    expect(parseMrzDate("741301", "birth")).toBeNull();
    expect(parseMrzDate("740100", "birth")).toBeNull();
  });

  it("uses the 2000s century when the two-digit year is within the pivot", () => {
    expect(parseMrzDate("100101", "birth")).toBe("2010-01-01");
  });
});

describe("parseSex - branches", () => {
  it("maps each documented value", () => {
    expect(parseSex("M")).toBe("male");
    expect(parseSex("F")).toBe("female");
    expect(parseSex("<")).toBe("nonspecified");
    expect(parseSex("X")).toBe("nonspecified");
  });
});

describe("correctSegment - branches", () => {
  it("returns null when the check character is not a valid digit", () => {
    expect(correctSegment("740812", "X", "numeric")).toBeNull();
  });

  it("repairs a digit→letter substitution in alphanumeric mode", () => {
    // computeCheckDigit("AAAA") === 0; OCR misread the first A as 4.
    expect(correctSegment("4AAA", "0", "alphanumeric")).toBe("AAAA");
  });

  it("repairs two substitutions at once", () => {
    expect(correctSegment("74O8I2", "2", "numeric")).toBe("740812");
  });
});

describe("createMRZ - branches", () => {
  it("throws on an invalid date input", () => {
    expect(() =>
      createMRZ({
        issuingState: "UTO",
        lastName: "ERIKSSON",
        firstName: "ANNA",
        documentNumber: "L898902C3",
        nationality: "UTO",
        birthDate: "not-a-date",
        sex: "male",
        expirationDate: "2030-01-01",
      }),
    ).toThrow();
  });

  it("encodes a non-specified sex and an absent personal number", () => {
    const lines = createMRZ({
      issuingState: "UTO",
      lastName: "ERIKSSON",
      firstName: "ANNA",
      documentNumber: "L898902C3",
      nationality: "UTO",
      birthDate: "740812",
      sex: "<",
      expirationDate: "120415",
    });
    const result = parse(lines);
    expect(result.valid).toBe(true);
    expect(result.fields.sex.value).toBe("nonspecified");
    expect(result.fields.personalNumber.value).toBeNull();
  });
});
