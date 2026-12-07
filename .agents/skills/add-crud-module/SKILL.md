---
name: add-crud-module
description: Add a new contract-first CRUD business module to the TenantOps SaaS Admin Console following all architectural guardrails and shared component patterns.
---

# Skill: Add CRUD Module

Use this skill whenever asked to add a new admin resource (e.g., API Keys, Audit Logs, Billing Plans, Webhooks).

## Steps

1. **Read the Golden Path**: Open `docs/adding-a-module.md` and inspect `src/features/workspaces/` as the reference implementation.
2. **Define Contract First**: Create `src/contracts/<singular>.ts` with Zod schemas for:
   - Entity (`<Singular>Schema`)
   - Create/Update input (`Create<Singular>InputSchema`, `Update<Singular>InputSchema`)
   - List query (`<Singular>ListQuerySchema`)
   - Paginated response (`createPaginatedResponseSchema(<Singular>Schema)`)
3. **Wire Mock Layer**:
   - Add seed records + getters/setters to `src/mocks/db.ts` (persisted in `localStorage` and cleared in `reset()`).
   - Add `GET`, `POST`, `PATCH`, `DELETE` handlers under `/api/v1/<plural>` in `src/mocks/handlers.ts` using `applyMockControls()` and Zod validation.
4. **Implement Feature Slice (`src/features/<plural>/`)**:
   - `api.ts`: typed functions calling `apiRequest` from `@/api/client`.
   - `hooks.ts`: TanStack Query hooks + query key factory + cache invalidation.
   - `<Singular>FormModal.tsx`: React Hook Form + `zodResolver` wrapped in `FormModal`.
   - `<Plural>Page.tsx`: compose `FilterBar`, `DataTable`, `StatusBadge`, `ConfirmDialog`, and `useToast`.
   - `<Plural>Page.test.tsx`: Vitest + RTL integration test covering list/filter + create/edit/delete against MSW.
5. **Register Navigation & Guardrails**:
   - Add route in `src/App.tsx` and sidebar item in `src/components/layout/AppShell.tsx`.
   - Add cross-feature `no-restricted-imports` rule for the new feature in `eslint.config.js`.
6. **Verify**: Run `pnpm verify` and fix any failure before finishing.
