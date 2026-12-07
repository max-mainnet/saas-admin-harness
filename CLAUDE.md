# CLAUDE.md

@AGENTS.md

## Claude Code Specific Integration

- `AGENTS.md` is the single source of truth shared with Codex. Never duplicate or diverge rules here.
- Custom slash commands in `.claude/commands/`:
  - `/verify` — run the 6-gate verification pipeline and fix any failures.
  - `/add-module <singular> <plural>` — scaffold and wire a new CRUD module via `pnpm run scaffold:module`.
  - `/contract-sync` — sync `src/contracts/`, `src/mocks/handlers.ts`, and `docs/openapi.json`.
  - `/review-change` — run a structured pre-commit self-review with `pnpm verify:json`.
- Active hooks in `.claude/settings.json`:
  - `PreToolUse`: blocks destructive commands (`rm -rf /`, `git push --force`, `git reset --hard`) and direct edits to `public/mockServiceWorker.js`.
  - `PostToolUse`: runs `--max-warnings=0` ESLint immediately after editing `.ts`/`.tsx` files and reminds you to sync OpenAPI when contracts/handlers change.
