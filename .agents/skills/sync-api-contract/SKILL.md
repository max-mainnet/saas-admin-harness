---
name: sync-api-contract
description: Safely evolve Zod API contracts, MSW v2 handlers, and OpenAPI 3.1 specs with zero drift between frontend, mocks, and backend documentation.
---

# Skill: Sync API Contract

Use this skill whenever adding or modifying an API endpoint, request payload, or response schema.

## Steps

1. **Edit Contract First**: Update or add Zod schemas in `src/contracts/<domain>.ts`.
2. **Update MSW Handler**: Mirror the exact contract validation and response shape in `src/mocks/handlers.ts`.
3. **Sync OpenAPI 3.1 Spec**: Update `scripts/generate-openapi.mjs` and run:
   ```bash
   pnpm run openapi:generate
   ```
4. **Verify Zero Drift**: Run `pnpm verify` (which executes `typecheck`, `lint`, `test`, `openapi:check`, `harness:check`, and `build`).
