---
name: review-change
description: Run a deterministic pre-commit self-review across architectural boundaries, i18n parity, OpenAPI sync, and verification gates.
---

# Skill: Review Change

Use this skill before committing or opening a pull request.

## Checklist

1. Run `pnpm verify:json` and verify `"ok": true` across all 6 gates (`typecheck`, `lint`, `test`, `openapi:check`, `harness:check`, `build`).
2. Confirm no escape hatches (`@ts-ignore`, `: any`, `as any`, `eslint-disable`) were introduced.
3. Confirm new or modified UI strings exist in both `src/i18n/locales/en.ts` and `src/i18n/locales/zh.ts`.
4. Confirm tests cover both happy-path and validation/error behavior.
