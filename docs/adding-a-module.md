# Golden Path: Adding a New CRUD Module

Follow this checklist (or invoke `/add-module <name>` in Claude Code / the `add-crud-module` skill in Codex) to add a new module with zero drift.

Reference implementation: `src/features/workspaces/`.

## Checklist

1. **Contract (`src/contracts/<singular>.ts`)**
   - Define `<Singular>Schema`, `Create<Singular>InputSchema`, `Update<Singular>InputSchema`, `<Singular>ListQuerySchema`, and `<Singular>ListResponseSchema = createPaginatedResponseSchema(<Singular>Schema)`.
2. **Mock Database & Handlers (`src/mocks/db.ts`, `src/mocks/handlers.ts`)**
   - Add realistic seed rows and `get<Plural>` / `set<Plural>` helpers to `mockDb` (included in `persist()` and `reset()`).
   - Add `GET`, `POST`, `PATCH`, `DELETE` MSW handlers under `/api/v1/<plural>` with `applyMockControls()` and Zod request validation.
3. **Feature Slice (`src/features/<plural>/`)**
   - `api.ts`: typed `list`, `create`, `update`, `delete` functions using `apiRequest`.
   - `hooks.ts`: TanStack Query hooks + query key factory + `invalidateQueries` on mutations.
   - `<Singular>FormModal.tsx`: React Hook Form + `zodResolver` inside `FormModal`.
   - `<Plural>Page.tsx`: compose `FilterBar`, `DataTable`, `StatusBadge`, `ConfirmDialog`, and `useToast`.
   - `<Plural>Page.test.tsx`: integration test verifying list/filter + create/edit/delete via MSW.
4. **Routing, Navigation & i18n**
   - Add `<Route path="/<plural>" element={<PluralPage />} />` in `src/App.tsx`.
   - Add navigation entry in `src/components/layout/AppShell.tsx`.
   - Add matching English and Chinese translation keys in `src/i18n/locales/en.ts` and `src/i18n/locales/zh.ts`.
5. **Architectural Guardrail**
   - Add a `no-restricted-imports` block for `src/features/<plural>/**` in `eslint.config.js`.
6. **Verify**
   - Run `pnpm verify` and ensure all 5 gates pass.
