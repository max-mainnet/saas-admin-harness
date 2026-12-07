Run the repository's full verification gate (`pnpm verify`) and ensure every check passes:

1. Execute `pnpm verify`.
2. If any step fails (`typecheck`, `lint`, `test`, `harness:check`, or `build`), inspect the exact error, fix the root cause (never weaken lint/TS rules or skip tests), and re-run `pnpm verify`.
3. Report a concise pass/fail summary for each of the 5 stages.
