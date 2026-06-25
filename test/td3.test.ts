import { describe, expect, it } from "vitest";
import { createMRZ } from "../src/createMRZ";
import { UnsupportedFormatError } from "../src/errors";
import { parse } from "../src/parse";

const CANONICAL = [
  "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
  "L898902C36UTO7408122F1204159ZE184226B<<<<<10",
];

describe("parse (TD3)", () => {
  it("parses and validates the canonical ICAO example", () => {
    const result = parse(CANONICAL);
    expect(result.format).toBe("TD3");
    expect(result.valid).toBe(true);
    expect(result.corrected).toBe(false);
    expect(result.fields.documentType.value).toBe("P");
    expect(result.fields.issuingState.value).toBe("UTO");
    expect(result.fields.documentNumber.value).toBe("L898902C3");
    expect(result.fields.lastName.value).toBe("ERIKSSON");
    expect(result.fields.firstName.value).toBe("ANNA MARIA");
    expect(result.fields.nationality.value).toBe("UTO");
    expect(result.fields.sex.value).toBe("female");
    expect(result.fields.birthDate.value).toBe("1974-08-12");
    expect(result.fields.expirationDate.value).toBe("2012-04-15");
  });

  it("accepts a single string with line breaks and stray whitespace", () => {
    const result = parse(`  ${CANONICAL[0]} \n ${CANONICAL[1]}  `);
    expect(result.valid).toBe(true);
  });

  it("flags an invalid document-number check digit", () => {
    const broken = [CANONICAL[0], "L898902C35UTO7408122F1204159ZE184226B<<<<<10"];
    const result = parse(broken);
    expect(result.valid).toBe(false);
    expect(result.details.find((detail) => detail.field === "documentNumber")?.valid).toBe(false);
  });

  it("throws for an unsupported number of lines", () => {
    expect(() => parse(["onlyoneline"])).toThrow(UnsupportedFormatError);
  });
});

describe("createMRZ", () => {
  it("round-trips the canonical record", () => {
    const lines = createMRZ({
      documentType: "P",
      issuingState: "UTO",
      lastName: "ERIKSSON",
      firstName: "ANNA MARIA",
      documentNumber: "L898902C3",
      nationality: "UTO",
      birthDate: "740812",
      sex: "female",
      expirationDate: "120415",
      personalNumber: "ZE184226B",
    });
    expect(lines).toEqual(CANONICAL);
    expect(parse(lines).valid).toBe(true);
  });

  it("accepts ISO dates", () => {
    const lines = createMRZ({
      issuingState: "UTO",
      lastName: "ERIKSSON",
      firstName: "ANNA MARIA",
      documentNumber: "L898902C3",
      nationality: "UTO",
      birthDate: "1974-08-12",
      sex: "female",
      expirationDate: "2012-04-15",
      personalNumber: "ZE184226B",
    });
    expect(lines).toEqual(CANONICAL);
  });
});
