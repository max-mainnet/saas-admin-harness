# Harness Engineering Architecture

TenantOps Admin treats **AI Agent Reliability** as a first-class engineering discipline. Both **Claude Code** and **Codex** share the exact same single source of truth, mechanical guardrails, and closed-loop verification pipeline.

## System Overview

```mermaid
flowchart TD
  A["AGENTS.md (Single Source of Truth, <=120 lines)"] --> B["Codex (.codex/config.toml + .agents/skills/)"]
  A --> C["Claude Code (CLAUDE.md @AGENTS.md + .claude/settings.json + commands/)"]
  B --> D["Edit / Scaffold (pnpm run scaffold:module)"]
  C --> E["PreToolUse Guardrail (Blocks destructive cmd / SW edits)"]
  E --> D
  D --> F["PostToolUse Hook (Instant ESLint + Contract Drift Reminder)"]
  F --> G["pnpm verify / pnpm verify:json"]
  G --> H1["1. typecheck (strict + noUncheckedIndexedAccess)"]
  G --> H2["2. lint (ESLint architectural boundaries)"]
  G --> H3["3. test (Vitest + RTL + MSW v2)"]
  G --> H4["4. openapi:check (MSW <-> OpenAPI 3.1 parity)"]
  G --> H5["5. harness:check (7 mechanical invariants)"]
  G --> H6["6. build (Vite production bundle)"]
```

## Four Pillars of This Harness

### 1. Progressive Context & Zero-Drift Dual-Agent Entry
- `AGENTS.md` is the canonical root instruction file read natively by Codex and capped at **120 lines** (enforced mechanically by `scripts/check-harness.mjs`) so agent context stays crisp.
- `CLAUDE.md` imports `@AGENTS.md` as a thin adapter so rules never diverge between Claude Code and Codex.
- Deep guides (`docs/architecture.md`, `docs/api-contract.md`, `docs/adding-a-module.md`, `docs/harness-engineering.md`) are loaded on demand; broken doc links in `AGENTS.md` fail `harness:check`.
- Portable workflows live in `.agents/skills/` (`add-crud-module`, `verify-and-fix`, `sync-api-contract`, `review-change`) with validated YAML frontmatter.

### 2. Active Safety & Instant Feedback Hooks
- **Claude Code `PreToolUse`** (`.claude/settings.json`): blocks destructive shell patterns (`rm -rf /`, `git push --force`, `git reset --hard`) and prevents accidental manual edits to generated `public/mockServiceWorker.js`.
- **Claude Code `PostToolUse`**: runs `--max-warnings=0` ESLint immediately on every edited `.ts`/`.tsx` file and emits a contract-sync reminder whenever `src/contracts/` or `src/mocks/handlers.ts` changes.
- **Native Git Hook** (`.githooks/pre-commit`, enabled via `pnpm run hooks:install`): enforces `typecheck`, `lint`, `openapi:check`, and `harness:check` on local commits.

### 3. Mechanical Architectural & Quality Invariants (`scripts/check-harness.mjs` + `eslint.config.js`)
1. **No Domain Leakage**: `src/components/` cannot import from `src/features/`.
2. **Feature Isolation Parity**: Every feature under `src/features/*` cannot cross-import another feature AND must have an explicit isolation rule in `eslint.config.js`.
3. **No Raw `fetch` in UI**: Pages and modals must use the `hooks.ts -> api.ts -> apiRequest` layer.
4. **Uniform Feature Slice**: Every feature must include `api.ts`, `hooks.ts`, `*FormModal.tsx`, `*Page.tsx`, and `*Page.test.tsx`.
5. **No Escape Hatches**: Scans all `src/**/*.{ts,tsx}` and fails on `@ts-ignore`, `@ts-nocheck`, `: any`, `as any`, or arbitrary `eslint-disable` comments.
6. **i18n Parity**: `src/i18n/locales/en.ts` and `zh.ts` must have 100% identical keys and non-empty values.
7. **OpenAPI 3.1 Contract Parity** (`pnpm run openapi:check`): Every `/api/v1/*` route in `src/mocks/handlers.ts` must be documented in `docs/openapi.json` with zero drift.

### 4. Deterministic Scaffolding & Machine-Readable Verification
- **Fast Iteration**: `pnpm run scaffold:module <singular> <plural>` generates a complete, guardrail-compliant CRUD module skeleton in one command.
- **Machine-Readable Verification**: `pnpm verify` (human summary) and `pnpm verify:json` (structured JSON with per-stage pass/fail, timings, and trimmed error tails) give Claude Code, Codex, and GitHub Actions an unambiguous completion signal.
