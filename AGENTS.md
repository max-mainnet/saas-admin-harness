# AGENTS.md — TenantOps SaaS Admin Harness

Canonical instructions for **Codex**, **Claude Code**, and human engineers. Keep this file concise; read linked docs on demand rather than guessing conventions.

## Project Summary

React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 SaaS Admin Console (`TenantOps`) using a **contract-first** API architecture (`Zod` schemas + `MSW v2` mock handlers shared across browser and Vitest).

## Golden Verification Command

Before declaring any task complete, run:

```bash
pnpm verify
```

`pnpm verify` executes in order:
1. `pnpm run typecheck` (`tsc -b --noEmit`)
2. `pnpm run lint` (ESLint + architectural boundary enforcement)
3. `pnpm run test` (Vitest + React Testing Library + MSW)
4. `pnpm run harness:check` (repo harness & module structure integrity)
5. `pnpm run build` (production Vite bundle)

Other useful commands:
- `pnpm dev` — start local dev server with MSW browser mock enabled
- `pnpm test:watch` — interactive Vitest runner
- `pnpm test:e2e` — Playwright E2E smoke test against production preview

## Non-Negotiable Architecture Rules

1. **Contract-First (`src/contracts/`)**: Every API resource MUST define Zod schemas for entity, create/update inputs, list query, and paginated response before writing UI or mocks.
2. **No Raw `fetch` in UI**: Pages and modals MUST call `src/features/<module>/hooks.ts` -> `api.ts` -> `src/api/client.ts` (enforced by ESLint).
3. **No Cross-Feature Imports**: `src/features/<A>/` MUST NOT import from `src/features/<B>/`. Share schemas via `src/contracts/` and UI primitives via `src/components/crud/` (enforced by ESLint).
4. **Domain-Agnostic Shared Components**: `src/components/` MUST NOT import from `src/features/` (enforced by ESLint).
5. **Single Mock Source of Truth**: Browser dev mocks and Vitest tests share `src/mocks/handlers.ts` + `src/mocks/db.ts`. Never create parallel mock implementations in test files unless testing an edge-case override via `server.use(...)`.
6. **Complete Feature Slice**: Every feature under `src/features/<name>/` MUST contain `api.ts`, `hooks.ts`, `<Name>FormModal.tsx`, `<Name>Page.tsx`, and `<Name>Page.test.tsx` (enforced by `pnpm run harness:check`).
7. **Bilingual i18n Parity**: All user-facing copy MUST use `useI18n().t(...)` with matching keys in `src/i18n/locales/en.ts` and `src/i18n/locales/zh.ts` (enforced by TypeScript and `pnpm run harness:check`).

## Progressive Disclosure Docs (Read on Demand)

- Architecture & dependency graph: `docs/architecture.md`
- Backend API contract & live-API cutover: `docs/api-contract.md`
- Golden Path for adding a new CRUD module: `docs/adding-a-module.md`

## Portable Skills (`.agents/skills/`)

- `add-crud-module` — step-by-step workflow to scaffold a new CRUD module matching all guardrails
- `verify-and-fix` — deterministic loop to run `pnpm verify` and fix failures cleanly
