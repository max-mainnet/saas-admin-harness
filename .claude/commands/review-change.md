Perform a structured self-review of the current workspace changes before committing:

1. Inspect `git diff --stat` and `git diff`.
2. Verify all non-negotiable rules in `AGENTS.md`:
   - No raw `fetch` in UI components, no cross-feature imports, no `any` / `@ts-ignore` escape hatches.
   - All user-facing copy uses `useI18n().t(...)` with matching EN/ZH keys.
   - Any contract/handler change is reflected in `docs/openapi.json`.
3. Run `pnpm verify:json` and report the structured pass/fail summary for all 6 gates.
