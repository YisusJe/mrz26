# Contributing

Thanks for your interest in improving `@mrz26/mrz`.

## Getting started

```bash
pnpm install
pnpm check   # lint + typecheck + test
```

## Guidelines

- **Keep zero runtime dependencies.** Everything ships as pure TypeScript.
- **Validation must stay deterministic.** Never rely on heuristics for check-digit results.
- **Add tests** for every new format or fix. Use `createMRZ` to generate fixtures and
  ICAO 9303 sample data for known-good/known-bad cases. Do not commit real personal documents.
- Run `pnpm lint:fix` before opening a pull request.
- Coverage thresholds are enforced in CI (see `vitest.config.ts`).

## Adding a new format

1. Add field offsets under `src/formats/<format>.ts`.
2. Wire detection in `src/parse.ts` (`detectFormat`).
3. Export any new public types from `src/index.ts`.
4. Add tests under `test/`.

## Releases

The package is published to [JSR](https://jsr.io). To cut a release:

1. Bump the version in **both** `package.json` and `jsr.json`.
2. Commit and push, then create a tag `vX.Y.Z`.
3. The `release` workflow runs checks and publishes to JSR via GitHub OIDC.
