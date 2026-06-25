# @mrz26/mrz

Parse and validate the **Machine Readable Zone (MRZ)** of identity documents,
following the **ICAO 9303** specification.

- **Zero runtime dependencies** — pure TypeScript.
- **Deterministic validation** — verifies every ICAO 9303 check digit (including the composite).
- **OCR/AI error correction** — optionally repairs common misreads (`O↔0`, `I↔1`, `S↔5`, …) to satisfy check digits.
- **Runs everywhere** — Deno (Supabase Edge Functions), Node.js, and the browser.
- **Typed results** — structured, serializable output.

> **Status:** v0.x. The **TD3 (passport)** format is implemented. TD1/TD2 and visa
> formats (MRV-A/MRV-B) are on the roadmap.

## Install

### Deno / JSR (recommended)

```ts
import { parse } from "jsr:@mrz26/mrz";
```

### Node.js

```bash
pnpm add @mrz26/mrz
```

## Usage

```ts
import { parse } from "@mrz26/mrz";

const result = parse([
  "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
  "L898902C36UTO7408122F1204159ZE184226B<<<<<10",
]);

result.valid; // true
result.fields.documentNumber.value; // "L898902C3"
result.fields.lastName.value; // "ERIKSSON"
result.fields.firstName.value; // "ANNA MARIA"
result.fields.birthDate.value; // "1974-08-12"
result.fields.expirationDate.value; // "2012-04-15"
result.fields.sex.value; // "female"
```

You can also pass a single string with line breaks; whitespace is normalized automatically.

### Error correction (for OCR / vision-model output)

When the MRZ lines come from OCR or an LLM (e.g. OpenAI vision), enable
`errorCorrection` so common character confusions are repaired before validation:

```ts
const result = parse(lines, { errorCorrection: true });

result.corrected; // true if any character was fixed
result.valid; // re-checked after correction
```

The model only **reads** the MRZ; this library **decides** validity deterministically
via the check digits — never trust an LLM to compute check digits.

### Building an MRZ (fixtures / tests)

```ts
import { createMRZ } from "@mrz26/mrz";

const lines = createMRZ({
  issuingState: "UTO",
  lastName: "ERIKSSON",
  firstName: "ANNA MARIA",
  documentNumber: "L898902C3",
  nationality: "UTO",
  birthDate: "1974-08-12", // or "740812"
  sex: "female",
  expirationDate: "2012-04-15",
  personalNumber: "ZE184226B",
});
```

## API

### `parse(input, options?) => ParseResult`

- `input`: `string | string[]` — the MRZ as a single string (with line breaks) or array of lines.
- `options.errorCorrection?: boolean` — repair OCR substitutions to satisfy check digits (default `false`).
- `options.format?: MrzFormat` — force a format instead of auto-detecting it.
- Throws `UnsupportedFormatError` for unsupported / unimplemented formats.

`ParseResult` includes `format`, `valid`, `corrected`, the normalized `lines`,
a per-field `details` list, and a typed `fields` object where each field exposes
`{ value, raw, valid, start, end, line }`.

### `createMRZ(data) => string[]`

Builds a valid TD3 MRZ (two 44-character lines), computing all check digits.

### Helpers

- `computeCheckDigit(data) => number`
- `validateCheckDigit(data, checkChar) => boolean`
- `charValue(char) => number`

## Supported formats

| Format | Document | Status |
|--------|----------|--------|
| TD3 | Passport | Implemented |
| TD1 | ID card (3 lines) | Planned |
| TD2 | Official document (2 lines) | Planned |
| MRV-A / MRV-B | Visas | Planned |

## Development

```bash
pnpm install
pnpm test        # run tests
pnpm coverage    # tests with coverage
pnpm lint        # Biome lint + format check
pnpm typecheck   # tsc --noEmit
pnpm check       # lint + typecheck + test
pnpm build       # bundle (tsdown) for npm consumers
```

## License

[MIT](./LICENSE)
