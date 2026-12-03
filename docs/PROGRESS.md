# Progress

Dated log, newest at the bottom. One or two lines per task: what changed, anything left half-done.

## Current status
**Phase 0 done → starting Phase 1.** Next item: *Migrate client to TypeScript* (see `TODO.md`).

## Log
- **2026-12-03**: Rebuild kicked off on branch `rebuild/setup`. Moved the v1 app into `client/` (build verified: `cd client && npm run build`). Old README kept as `client/README.legacy.md`. Added CLAUDE.md, AGENTS.md and docs (CONTEXT, STACK, ARCHITECTURE, DESIGN, CARD_DESIGNS, DECISIONS, TODO, PROGRESS). `server/` is an empty placeholder.
  - ⚠️ Before merging to `main`: set the Vercel project's Root Directory to `client`, or the live site's build will fail.
