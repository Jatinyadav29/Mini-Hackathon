# TODO

Work top to bottom. One item at a time. Tick `[x]` when done and log it in `PROGRESS.md`.

## Phase 0 — Setup ✅
- [x] Move v1 app into `client/`
- [x] Write project docs (CLAUDE.md, AGENTS.md, docs/*)
- [ ] Vercel: set project Root Directory to `client` (manual, in Vercel dashboard) before merging to `main`

## Phase 1 — Foundation (backend + TS)
### Server
- [x] Scaffold `server/` (Express 5 + TS, tsx watch, env validation with Zod, pino, helmet, cors, error handler)
- [x] MongoDB connection + models: User, Player, Squad, RefreshToken
- [x] Auth module: register/login/refresh/logout/me, bcrypt, rotating refresh tokens
- [x] Players module: filtered + paginated search, indexes
- [ ] Seed script: import players (pick data source, ≥ 1000 players with stats) + Cloudinary upload
- [ ] Squads module: CRUD + ownership checks + visibility
- [ ] Rate limiting (Redis store) on auth routes
- [ ] Tests: auth + squads (Vitest + Supertest + mongodb-memory-server). Auth tests + `tests/helpers/db.ts` already landed with the auth module.
- [ ] `.env.example` for both apps
### Client
- [x] Migrate client to TypeScript (`tsconfig`, rename files, type the slices and player data)
- [x] Add Prettier, Husky + lint-staged
- [x] Restructure to feature folders (see ARCHITECTURE.md)
- [ ] Add TanStack Query + axios instance with refresh interceptor
- [ ] Replace localStorage auth with API auth (login, register, logout, `/me`)
- [ ] Squads: save/load/delete via API, working share links `/squad/:id`

## Phase 2 — Game + UI overhaul
- [ ] Design tokens (`tokens.css`) + shadcn/ui setup
- [ ] PlayerCard base + `usePointerTilt` + sizes (CARD_DESIGNS.md build step 1)
- [ ] Variants: Forged, Chrome, Crown
- [ ] Variants: Prism, Obsidian
- [ ] Variants: Neon, Marble, Frost, Nation, Halftone
- [ ] `/dev/cards` playground
- [ ] Formations: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 4-1-2-1-2 (data-driven slot coordinates)
- [ ] Pitch redesign + dnd-kit drag/swap between slots
- [ ] Chemistry: shared `calcChemistry()` + unit tests + animated chemistry lines
- [ ] Draft mode: server `/drafts` endpoints + 5-card GSAP reveal + walkout for 90+
- [ ] Player picker: filters, search, infinite scroll, skeletons
- [ ] Player detail drawer: `lg` card + stat radar
- [ ] Landing page redesign (GSAP hero, SplitText)
- [ ] Page transitions, empty/error states, reduced-motion pass

## Phase 3 — Community + modes
- [ ] Public/private squads, likes, comments
- [ ] Leaderboard (aggregation pipeline + Redis cache)
- [ ] Remix squad
- [ ] Budget mode (player prices, coin cap)
- [ ] Squad-vs-squad match simulator + match report
- [ ] Export squad as image (html-to-image) + OG images for share links
- [ ] Email verification + password reset (Nodemailer), Google OAuth

## Phase 4 — Advanced + production
- [ ] Socket.IO live multiplayer snake draft (rooms, timers, reconnect)
- [ ] AI squad builder ("counter-attacking XI under 900 coins") + AI squad analysis
- [ ] Docker + docker-compose (api, mongo, redis)
- [ ] GitHub Actions CI (lint, test, build)
- [ ] Deploy server (Render/EC2), env + CORS for prod
- [ ] Sentry (client + server), Lighthouse ≥ 90, Playwright e2e for the core flow
- [ ] Optional: R3F 3D pack opening, Rive celebration mascot
