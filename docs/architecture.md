# Architecture Overview

TenantOps Admin uses a strict layered architecture designed for fast iteration by both human engineers and AI coding agents (Claude Code & Codex).

## Dependency Direction

```text
src/features/<module>/   (Domain pages, modals, hooks, api wrappers, tests)
        │
        ├──▶ src/components/crud/   (Domain-agnostic reusable table, filter, modal, confirm, badge, toast)
        ├──▶ src/api/client.ts      (Typed fetch client + runtime Zod validation)
        └──▶ src/contracts/         (Single source of truth: Zod schemas & TS types)
                    ▲
                    │
             src/mocks/             (MSW v2 REST handlers + localStorage seed DB; shared by browser & Vitest)
```

## Enforced Boundaries

These rules are mechanically enforced by `eslint.config.js` and `scripts/check-harness.mjs`:

1. **`src/components/` is domain-agnostic**: Cannot import from `src/features/`.
2. **Feature isolation**: `src/features/workspaces/` and `src/features/members/` cannot import each other's internals. Cross-domain needs go through `src/contracts/` and `src/api/client.ts`.
3. **No raw `fetch` in UI**: `*Page.tsx` and `*Modal.tsx` must use feature hooks and `api.ts`.
4. **Uniform feature slice**: Every directory under `src/features/` must include `api.ts`, `hooks.ts`, `*FormModal.tsx`, `*Page.tsx`, and `*Page.test.tsx`.

## Shared CRUD Primitives (`src/components/crud/`)

- **`DataTable<T>`**: Generic typed table supporting server/mock pagination, column sorting, skeleton loading, empty states, and error retry.
- **`FilterBar`**: Search input + declarative select dropdowns + active filter reset + primary action slot.
- **`FormModal`**: Accessible modal form container with Escape close, submission loading state, and server error banner.
- **`ConfirmDialog`**: Reusable destructive action confirmation dialog.
- **`StatusBadge`**: Consistent semantic status/plan/role pills.
- **`ToastProvider`**: Non-blocking success/error feedback for mutations.
