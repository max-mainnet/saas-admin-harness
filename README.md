# TenantOps Admin — React SaaS Console & AI Agent Harness

A React + TypeScript SaaS Admin Console built with **contract-first API design** and **dual-agent Harness Engineering** compatible with both **Claude Code** and **Codex**.

- **Live Demo (Vercel)**: https://saas-admin-harness.vercel.app
- **Demo Login**: Any valid email + 6+ char password (pre-filled on `/login`), or 3-step registration on `/register` (demo code: `123456`).

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:5173`. MSW v2 intercepts `/api/v1/*` requests in the browser with seed data persisted in `localStorage`. Use the **Mock Controls** bar in the top header to test latency, simulate 500 errors, or reset seed data.

## Verification Pipeline (6-Gate Harness)

```bash
pnpm verify        # Human-readable summary across all 6 gates
pnpm verify:json   # Structured JSON report for Claude Code / Codex / CI loops
```

Runs all 6 deterministic gates in sequence:
1. `typecheck` — `tsc -b --noEmit` (`strict: true`, `noUncheckedIndexedAccess: true`)
2. `lint` — ESLint with architectural boundary rules (no domain imports in `components/`, no cross-feature imports, no raw `fetch` in UI)
3. `test` — Vitest + React Testing Library + MSW v2 integration tests (5 suites / 8 tests covering Auth, Profile, Workspaces, Members, Bulk Ops, i18n)
4. `openapi:check` — Verifies `docs/openapi.json` (OpenAPI 3.1) matches every `/api/v1/*` MSW route with zero drift
5. `harness:check` — Enforces 7 mechanical invariants (AGENTS/CLAUDE sync, <=120-line context budget, valid doc pointers, feature-slice completeness + ESLint isolation parity, zero `@ts-ignore`/`any`/`eslint-disable` escape hatches, valid skill frontmatter, EN/ZH i18n key parity)
6. `build` — Production Vite build

Other harness commands:
- `pnpm run scaffold:module <singular> <plural>` — Deterministic CRUD module generator (supports `--dry-run`)
- `pnpm run openapi:generate` — Regenerate `docs/openapi.json`
- `pnpm run hooks:install` — Enable native `.githooks/pre-commit`
- `pnpm test:e2e` — Playwright E2E smoke test

See [docs/harness-engineering.md](docs/harness-engineering.md) for the full architecture diagram and guardrail matrix.

## Implemented Business Modules

1. **Workspaces (`/workspaces`)** — SaaS tenant management with search, plan/status filters, sorting, pagination, create/edit modal with Zod validation, and delete confirmation.
2. **Members (`/members`)** — User & role management linked to Workspaces, with workspace/role/status filters, sorting, pagination, invite/edit modal, and removal confirmation.

Both modules share generic CRUD primitives in `src/components/crud/`:
`DataTable<T>`, `FilterBar`, `FormModal`, `ConfirmDialog`, `StatusBadge`, and `ToastProvider`.

## Internationalization (i18n: EN / 中文)

- Type-safe bilingual dictionaries in `src/i18n/locales/en.ts` and `src/i18n/locales/zh.ts` with `localStorage` persistence and an `EN / 中文` switcher in the top header.
- Key parity between `en.ts` and `zh.ts` is enforced both at compile time (`TranslationDict`) and mechanically in `pnpm run harness:check`.

## Fast Frontend–Backend Collaboration

- **Single Contract Source (`src/contracts/`)**: Zod schemas define entities, create/update inputs, list queries, and paginated envelopes.
- **Shared Mock Layer (`src/mocks/`)**: Browser dev and Vitest tests share the exact same MSW v2 handlers and Zod validation.
- **Zero-Code Cutover to Real Backend**: Copy `.env.example` to `.env.local` and set:
  ```bash
  VITE_USE_MOCK=false
  VITE_API_BASE_URL=https://your-api.example.com/api/v1
  ```
  Runtime Zod parsing in `src/api/client.ts` immediately surfaces any backend contract drift.

## Harness Engineering (Claude Code + Codex Compatible)

| Layer | Files | Purpose |
| :--- | :--- | :--- |
| **Canonical Agent Entry** | `AGENTS.md` | Single source of truth read natively by Codex (concise, <=120 lines) |
| **Claude Code Adapter** | `CLAUDE.md`, `.claude/settings.json`, `.claude/commands/` | References `@AGENTS.md` (zero drift), provides `/verify` & `/add-module` commands, plus `PostToolUse` ESLint feedback hook |
| **Codex Config & Portable Skills** | `.codex/config.toml`, `.agents/skills/` | Standard Agent Skills (`add-crud-module`, `verify-and-fix`) discoverable by both Codex and Claude Code |
| **Progressive Docs** | `docs/architecture.md`, `docs/api-contract.md`, `docs/adding-a-module.md` | Loaded on demand when extending modules or integrating backend APIs |
| **Mechanical Guardrails** | `eslint.config.js`, `scripts/check-harness.mjs`, `.github/workflows/ci.yml` | Enforces boundaries, feature-slice completeness, and CI verification |
