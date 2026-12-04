# CLAUDE.md — Squad Draft Studio (rebuild)

Agent instructions for Claude Code. Read this first, every session.

## What this is
An EA FC–inspired football squad draft app, being rebuilt from a client-only hackathon project into a production-grade full-stack app. Full context: `docs/CONTEXT.md`.

## Start of every session
1. Read `docs/PROGRESS.md` (where we are) and `docs/TODO.md` (what's next).
2. Read whichever of these the task touches:
   - `docs/STACK.md`: libraries and versions. Don't add a dependency that isn't listed without asking.
   - `docs/ARCHITECTURE.md`: folder layout, data models, API contract.
   - `docs/DESIGN.md`: design tokens, motion rules.
   - `docs/CARD_DESIGNS.md`: the player-card variant system.
   - `docs/DECISIONS.md`: settled decisions. Don't reopen them silently.
3. Work on **one TODO item at a time**.

## End of every task
- Tick the item in `docs/TODO.md` and add a dated line to `docs/PROGRESS.md` (what changed + anything left half-done).
- If you made a non-obvious choice, add an entry to `docs/DECISIONS.md`.
- Keep the summary to the user short: what changed, how to verify. No long essays.

## Repo layout
```
client/   React + Vite frontend (deployed on Vercel, root dir = client)
server/   Express 5 + TypeScript API (ESM)
docs/     Project docs (source of truth for plan + progress)
```

## Commands
```bash
# client (copy client/.env.example to client/.env.local first)
cd client && npm install && npm run dev      # http://localhost:5173
cd client && npm test && npm run build && npm run lint

# server (copy server/.env.example to server/.env first; needs MongoDB at MONGO_URI)
cd server && npm install && npm run dev      # http://localhost:4000/api/v1/health
cd server && npm run typecheck && npm run lint && npm test && npm run build
cd server && npm start                       # runs dist/server.js
```

## Rules
- **TypeScript** for all new code (client is migrating in Phase 1; server is TS from day one).
- **Server state** → TanStack Query. **UI/draft state** → Redux Toolkit. Never put server data in Redux.
- Validate every request body with **Zod** on the server; share types/schemas where possible.
- No secrets in code. Use `.env` (gitignored) and keep `.env.example` updated.
- Animations: only `transform`, `opacity`, `filter`. Always respect `prefers-reduced-motion` (see `docs/DESIGN.md`).
- Card visuals are **original designs**, inspired by FC but not copies. No EA logos/art, and no code copied from GPL repos (e.g. pokemon-cards-css). Learn the technique, write our own.
- Components: one component per file, `PascalCase.tsx`; hooks `useThing.ts`; feature folders over type folders.
- Commits: Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), small and focused.
- Don't delete `client/README.legacy.md` (it documents the original hackathon version).
- When unsure about scope, ask instead of guessing.
