Synchronize API contracts, MSW mock handlers, and the OpenAPI 3.1 specification:

1. Inspect recent changes in `src/contracts/` and `src/mocks/handlers.ts`.
2. Update `scripts/generate-openapi.mjs` so every route and schema matches `src/contracts/`.
3. Run `pnpm run openapi:generate` to update `docs/openapi.json`.
4. Run `pnpm verify` to confirm zero contract, type, or test drift.
