# AGENTS.md — TenantOps SaaS Admin Harness

Canonical instructions for **Codex**, **Claude Code**, and human engineers. Keep this file <=120 lines; read linked docs on demand.

## Project Summary

React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 SaaS Admin Console (`TenantOps`) with **contract-first** APIs (`Zod` + `OpenAPI 3.1` + `MSW v2`), bilingual i18n (`EN`/`中文`), Google OAuth + email auth, and dual-agent harness guardrails.

## Golden Verification Commands

Before declaring any task complete, run:

```bash
pnpm verify          # Human-readable 6-gate summary
pnpm verify:json     # Machine-readable JSON output for agent loops
```

`pnpm verify` executes 6 deterministic gates in order:
1. `typecheck` (`tsc -b --noEmit`)
2. `lint` (ESLint + architectural boundary enforcement)
3. `test` (Vitest + React Testing Library + MSW v2)
4. `openapi:check` (`docs/openapi.json` synced with `src/mocks/handlers.ts`)
5. `harness:check` (7 mechanical invariants: docs, slices, isolation, no escape hatches, i18n parity)
6. `build` (production Vite bundle)

Other commands:
- `pnpm dev` — local dev server with self-healing MSW mock
- `pnpm run scaffold:module <singular> <plural>` — generate a new CRUD feature slice
- `pnpm run openapi:generate` — regenerate `docs/openapi.json`
- `pnpm run hooks:install` — activate native `.githooks/pre-commit`
- `pnpm test:e2e` — Playwright E2E smoke test

## Non-Negotiable Architecture Rules

1. **Contract-First (`src/contracts/`)**: Define Zod schemas before UI or mocks, and keep `docs/openapi.json` in sync via `pnpm run openapi:generate`.
2. **No Raw `fetch` in UI**: Pages/modals must go through `hooks.ts -> api.ts -> src/api/client.ts` (enforced by ESLint).
3. **No Cross-Feature Imports**: `src/features/<A>/` must never import `src/features/<B>/`; every feature must have an isolation block in `eslint.config.js` (enforced by ESLint + `harness:check`).
4. **Domain-Agnostic Shared Components**: `src/components/` must never import from `src/features/` (enforced by ESLint).
5. **No Escape Hatches**: Never use `@ts-ignore`, `@ts-nocheck`, `: any`, `as any`, or `eslint-disable` to silence errors (enforced by `harness:check`).
6. **Complete Feature Slice**: Every `src/features/<name>/` must contain `api.ts`, `hooks.ts`, `<Name>FormModal.tsx`, `<Name>Page.tsx`, and `<Name>Page.test.tsx`.
7. **Bilingual i18n Parity**: All user-facing copy must use `useI18n().t(...)` with matching EN/ZH keys in `src/i18n/locales/{en,zh}.ts`.

## On-Demand Docs

- Harness architecture & guardrails: `docs/harness-engineering.md`
- Layering & dependency graph: `docs/architecture.md`
- Backend API contract & live cutover: `docs/api-contract.md`
- OpenAPI 3.1 spec: `docs/openapi.json`
- Golden Path for adding a CRUD module: `docs/adding-a-module.md`

## Portable Skills (`.agents/skills/`)

- `add-crud-module` — scaffold and wire a new CRUD module
- `sync-api-contract` — evolve Zod contracts, MSW handlers, and OpenAPI 3.1 with zero drift
- `verify-and-fix` — deterministic verify-and-repair loop
- `review-change` — pre-commit self-review checklist
