# Progress

Dated log, newest at the bottom. One or two lines per task: what changed, anything left half-done.

## Current status
**Phase 1 in progress.** Next item: *Restructure to feature folders* (see `TODO.md`).

## Log
- **2026-12-03**: Rebuild kicked off on branch `rebuild/setup`. Moved the v1 app into `client/` (build verified: `cd client && npm run build`). Old README kept as `client/README.legacy.md`. Added CLAUDE.md, AGENTS.md and docs (CONTEXT, STACK, ARCHITECTURE, DESIGN, CARD_DESIGNS, DECISIONS, TODO, PROGRESS). `server/` is an empty placeholder.
  - ⚠️ Before merging to `main`: set the Vercel project's Root Directory to `client`, or the live site's build will fail.
- **2026-12-03**: Migrated `client/` to TypeScript (strict). All `.js/.jsx` → `.ts/.tsx` incl. `vite.config.ts` + `eslint.config.ts` (typescript-eslint). Added `@/*` alias, `src/types/` (Player, PitchSlot, Squad, User, RootState/AppDispatch), typed slices, `src/app/hooks.ts` (`useAppDispatch`/`useAppSelector`, used everywhere), typed props/forms/route params. `npm run build` now type-checks first (`npm run typecheck`). Also cleared the 20 pre-existing lint errors (unused imports, `react-hooks/purity` false positive in Register). No `any`. Build/tsc/lint all clean.
  - Not done (by design): imports still relative except new files, and the duplicated `PITCH_SLOTS` in Draft/SquadViewer stay as-is. Both belong to the feature-folder restructure item.
- **2026-12-03**: Added Prettier (`.prettierrc`, `.prettierignore`, `prettier-plugin-tailwindcss`), `eslint-config-prettier`, Husky + lint-staged. Hooks live in root `.husky/` (installed by `client`'s `prepare`): pre-commit runs lint-staged (eslint --fix + prettier on staged `client/src` files), pre-push runs `npm run build` (typecheck + build). New scripts: `format`, `format:check` (`typecheck` already existed). Whole client formatted in a separate `style(client)` commit. See DECISIONS 010.
