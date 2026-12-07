# CLAUDE.md

@AGENTS.md

## Claude Code Specific Notes

- `AGENTS.md` is the single source of truth shared with Codex. Do not duplicate or diverge rules here; update `AGENTS.md` instead.
- Custom slash commands are available in `.claude/commands/`:
  - `/verify` — run the full verification pipeline and summarize/fix any failures.
  - `/add-module <resource-name>` — scaffold a new contract-first CRUD module following `docs/adding-a-module.md`.
- `.claude/settings.json` configures a `PostToolUse` hook that runs targeted ESLint checks after edits to `src/` files so boundary or lint violations surface immediately.
