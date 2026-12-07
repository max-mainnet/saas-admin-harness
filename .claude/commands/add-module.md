Scaffold a new SaaS CRUD module for `$ARGUMENTS` following the repository Golden Path:

1. Read `docs/adding-a-module.md` and `docs/api-contract.md`.
2. Create the Zod contract in `src/contracts/<singular>.ts`.
3. Add seed data & MSW v2 handlers in `src/mocks/db.ts` and `src/mocks/handlers.ts`.
4. Implement `src/features/<plural>/` with `api.ts`, `hooks.ts`, `<Singular>FormModal.tsx`, `<Plural>Page.tsx`, and `<Plural>Page.test.tsx`, reusing `DataTable`, `FilterBar`, `FormModal`, `ConfirmDialog`, and `StatusBadge` from `src/components/crud/`.
5. Register the route in `src/App.tsx` and navigation link in `src/components/layout/AppShell.tsx`.
6. Update ESLint cross-feature isolation rules in `eslint.config.js` for the new feature.
7. Run `pnpm verify` until all checks pass.
