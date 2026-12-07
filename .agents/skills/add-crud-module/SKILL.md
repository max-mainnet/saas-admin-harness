---
name: add-crud-module
description: Add a new contract-first CRUD business module to the TenantOps SaaS Admin Console using the deterministic scaffolder and architectural guardrails.
---

# Skill: Add CRUD Module

Use this skill whenever asked to add a new admin resource (e.g., API Keys, Webhooks, Billing Plans).

## Steps

1. **Scaffold the Golden Path**: Run the deterministic generator first:
   ```bash
   pnpm run scaffold:module <singular> <plural>
   ```
   This creates `src/contracts/<singular>.ts` and the complete 5-file slice under `src/features/<plural>/`.
2. **Customize Contract & Seed Data**:
   - Refine domain fields in `src/contracts/<singular>.ts`.
   - Add seed records + getters/setters in `src/mocks/db.ts` and REST handlers in `src/mocks/handlers.ts`.
3. **Wire Navigation, i18n & Isolation Guardrail**:
   - Register route in `src/App.tsx` and nav link in `src/components/layout/AppShell.tsx`.
   - Add matching EN/ZH translation keys in `src/i18n/locales/en.ts` and `src/i18n/locales/zh.ts`.
   - Add a cross-feature `no-restricted-imports` rule for `src/features/<plural>/**` in `eslint.config.js`.
4. **Sync OpenAPI & Verify**:
   - Update `scripts/generate-openapi.mjs` and run `pnpm run openapi:generate`.
   - Run `pnpm verify` until all 6 gates pass.
