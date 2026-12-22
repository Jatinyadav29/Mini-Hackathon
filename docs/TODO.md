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
- [x] Seed script: import players (pick data source, ≥ 1000 players with stats) + Cloudinary upload
- [x] Squads module: CRUD + ownership checks + visibility
- [x] Rate limiting (Redis store) on auth routes
- [x] Tests: auth + squads (Vitest + Supertest + mongodb-memory-server)
- [x] `.env.example` for both apps
### Client
- [x] Migrate client to TypeScript (`tsconfig`, rename files, type the slices and player data)
- [x] Add Prettier, Husky + lint-staged
- [x] Restructure to feature folders (see ARCHITECTURE.md)
- [x] Add TanStack Query + axios instance with refresh interceptor
- [x] Replace localStorage auth with API auth (login, register, logout, `/me`)
- [x] Squads: save/load/delete via API, working share links `/squad/:id`

## Phase 2 — Game + UI overhaul
- [x] Design tokens (`tokens.css`) + shadcn/ui setup
- [x] PlayerCard base + `usePointerTilt` + sizes (CARD_DESIGNS.md build step 1)
- [x] Variants: Forged, Chrome, Crown
- [x] Variants: Prism, Obsidian
- [x] Variants: Neon, Marble, Frost, Nation, Halftone
- [x] `/dev/cards` playground
- [x] Formations: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 4-1-2-1-2 (data-driven slot coordinates)
- [x] Pitch redesign + dnd-kit drag/swap between slots
- [x] Chemistry: shared `calcChemistry()` + unit tests + animated chemistry lines
- [x] Draft mode: server `/drafts` endpoints + 5-card GSAP reveal + walkout for 90+
- [x] Player picker: filters, search, infinite scroll, skeletons
- [x] Player detail drawer: `lg` card + stat radar
- [x] Landing page redesign (GSAP hero, SplitText)
- [x] Page transitions, empty/error states, reduced-motion pass

## Phase 2.5 — UI v2 (modern, gamified redesign)
Phase 2 shipped the systems (tokens, cards, pitch, chemistry, draft mode, picker). v2 reworks how the whole app **looks and feels**. Rules: UI-only unless an item says otherwise, keep every API contract, keep all tests green, one item per PR. Phase 3 waits until this is done. See DECISIONS 039.
- [x] Visual direction v2: research (`reference images/` + inspo MCP), rewrite DESIGN.md "Direction" + tokens for a gamified look (HUD panels, rarity glows, menu-screen layouts, game-style buttons), update `/dev/design`
- [x] Themed cards reachable in the real app (server + client): seed/derived rules set `cardVariant` (CARD_DESIGNS.md → "Themed variant rules"), per-squad card theme picker (`Squad.cardTheme`), captain pick → Halftone
- [x] App shell v2: HUD-style navbar (no About link), mobile bottom tab bar, new footer (About + GitHub + data credits + docs links)
- [x] Home v2: game "main menu" hub (Play Draft, Free Build, My Squads, Community: coming soon), new hero motion
- [x] Auth pages v2 (login/register as a game "sign in" screen)
- [x] Squad builder v2: pitch, slot cards, picker sheet, detail drawer, squad stats HUD (OVR / chemistry / completion meters)
- [x] Draft mode v2: pack screen, reveal and walkout restyled to match
- [x] Collection + Squad viewer v2 (squad cards as collectible tiles, share UI)
- [x] About page v2 (reached from the footer only)
- [x] Motion + feel pass: new animation set per DESIGN.md v2, optional UI sounds (Web Audio, muted by default, toggle), reduced-motion, mobile + Lighthouse + a11y QA

## Phase 3 — Community + modes
- [x] Public/private squads, likes, comments (+ community feed `/community`)
- [x] Leaderboard (aggregation pipeline + Redis cache)
- [x] Remix squad
- [x] Budget mode (player prices, coin cap)
- [x] Squad-vs-squad match simulator + match report
- [x] Export squad as image (html-to-image) + OG images for share links
- [x] Email verification + password reset (Nodemailer)
- [x] Google OAuth (Passport; split out of the email item, DECISIONS 056)

## Quality review
- [x] Review Phase 4 live drafts, AI coach and draft replacement failure handling. Add regression coverage.
- [x] Run both suites and review the README and draft/squad persistence (2026-12-22).
- [x] Make draft completion retry-safe, enforce one active draft per owner and enforce the squad cap under concurrency. Add regression tests for the cases in PROGRESS.md.
- [x] Align README Node prerequisites and remix behavior with the lockfiles and API.
- [x] Lazy-load the squad builder and verify the production bundle size.

## Phase 4 — Advanced + production
- [x] Socket.IO live multiplayer snake draft (rooms, timers, reconnect)
- [x] AI squad builder ("counter-attacking XI under 900 coins") + AI squad analysis
- [ ] Docker + docker-compose (api, mongo, redis)
- [ ] GitHub Actions CI (lint, test, build)
- [ ] Deploy server (Render/EC2), env + CORS for prod (incl. `SMTP_URL` / `MAIL_FROM`, `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` + the redirect URI in Google Cloud) (+ Vercel rewrites for `/s/*`, `/m/*`, `/og/*` to the API, and ship `server/assets/`)
- [ ] Sentry (client + server), Lighthouse ≥ 90, Playwright e2e for the core flow
- [ ] Optional: R3F 3D pack opening, Rive celebration mascot
