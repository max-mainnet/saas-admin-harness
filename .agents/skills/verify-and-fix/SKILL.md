---
name: verify-and-fix
description: Run the deterministic TenantOps verification pipeline (typecheck, lint, tests, harness check, build) and resolve any issues without weakening guardrails.
---

# Skill: Verify and Fix

Use this skill before completing any code change or when diagnosing regressions.

## Workflow

1. Run `pnpm verify`.
2. Address failures in order of signal:
   - **TypeScript (`typecheck`)**: Fix contract/type mismatches at the source (`src/contracts/` or callers); never introduce `any` or `@ts-ignore`.
   - **ESLint (`lint`)**: Respect architectural boundaries (`components/` must not import `features/`, features must not cross-import, UI must not call `fetch`).
   - **Tests (`test`)**: Ensure MSW handlers, Zod schemas, and UI assertions stay aligned.
   - **Harness (`harness:check`)**: Keep `AGENTS.md`, `CLAUDE.md`, `docs/`, and feature slice files complete.
   - **Build (`build`)**: Confirm clean Vite production bundle.
3. Re-run `pnpm verify` until exit code is `0`.
