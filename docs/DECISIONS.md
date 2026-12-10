# Decisions (ADR log)

Short records of settled choices. Newest at the bottom. To change one, add a new entry that supersedes it.

### 001 — Monorepo with `client/` and `server/` (2026-12-03)
Separate `package.json` per app, no workspace tooling yet. Keeps Vercel simple (root dir = `client`). Revisit if we add shared packages (then: npm workspaces + `packages/shared`).

### 002 — TypeScript everywhere (2026-12-03)
Server is TS from the start. Client migrates JS → TS in Phase 1 (rename + fix types incrementally, `strict: true`).

### 003 — Server state in TanStack Query, UI state in Redux (2026-12-03)
Redux keeps only the in-progress draft/UI state. Squads, players, users come from the API via Query.

### 004 — Auth: JWT access in memory + rotating refresh cookie (2026-12-03)
No tokens in localStorage. Refresh token is httpOnly, Secure, SameSite=Lax, rotated on every use, with reuse detection by token family.

### 005 — Draft candidates generated server-side (2026-12-03)
Prevents client rerolls/cheating. Seeded RNG stored on the Draft document.

### 006 — Motion for UI, GSAP for sequences (2026-12-03)
Motion (`motion/react`) for component-level animation and layout flights. GSAP (now 100% free including all plugins) for long timelines like the draft reveal and the hero. No game engine; R3F only as an optional Phase 4 extra.

### 007 — Multiple original card variants (2026-12-03)
10 variants defined in `CARD_DESIGNS.md`, auto-resolved by rating/type, all built with our own CSS. The pokemon-cards-css project (GPL-3.0) is a technique reference only; no code copied, to keep this repo's licence free. No EA assets.

### 008 — Player data from a seed pipeline + Cloudinary images (2026-12-03)
Stop hotlinking images. A seed script imports players (source TBD in Phase 1) and uploads cutouts to Cloudinary. Ratings/stats can be curated by us, since we're not bound to official values.

### 009 — Client TS setup: two tsconfigs, type-check in build (2026-12-03)
`tsconfig.json` covers `src/` only (DOM + `vite/client` types), so a bare `npx tsc --noEmit` really checks the app. `tsconfig.node.json` covers `vite.config.ts` / `eslint.config.ts` (Node types). We don't use the Vite template's solution-style root tsconfig because it makes `tsc --noEmit` a silent no-op. `npm run build` runs `npm run typecheck` (both configs) before `vite build`, so Vercel fails on type errors. Dev deps added: `typescript`, `typescript-eslint`, `@types/node` (pinned to ^22 to match the Node runtime). Player JSON is cast once (`as Player[]`) in `draftSlice` because JSON imports widen `position` to `string`. This goes away when players come from the API.

### 010 — Prettier/Husky/lint-staged live in `client/`, hooks at repo root (2026-12-03)
`.git` is at the repo root but all tooling deps live in `client/package.json` (one lockfile; Vercel builds `client/` only). `client`'s `prepare` script runs `cd .. && husky`, which points `core.hooksPath` at the root `.husky/`. Each hook `cd client` first, so `lint-staged` (config in `client/.lintstagedrc.json`, globs relative to `client/`) only touches staged `client/src` files. Pre-push runs `npm run build`, which already runs `typecheck` first, so it isn't run twice. `eslint-config-prettier/flat` is the last entry in the ESLint config. `prettier-plugin-tailwindcss` needs `tailwindStylesheet` (Tailwind v4). When `server/` exists, add its own lint-staged step to the same hooks.

### 011 — Client feature-folder conventions (2026-12-03, revised same day)
Each feature owns `pages/`, `components/` and its Redux slice (`features/<name>/<name>Slice.ts`). Store, typed hooks and routing live in `app/`. Imports are relative inside a feature and `@/...` across features. Features must not import each other's UI or constants. Anything two features share goes in `components/` or `lib/`, the exception being Redux actions (Navbar and Collection dispatch draft actions until squads come from the API). The formation is shared domain data, so it lives in `lib/formation.ts` as lines of slots (`FormationLine[]`), and the shared `components/pitch/Pitch` renders it. Draft and SquadViewer only supply `renderSlot`. `PitchSlot.row` was dropped because the line now carries it. Phase 2 formations then only need more data. `NotFound` sits flat in `components/` because it belongs to no feature. Route guards are singular (`ProtectedRoute`, `PublicRoute`).

### 012 — Page chrome comes from the route tree (2026-12-03)
Whether a page gets the footer is decided by which `AppShell` layout route it sits under (`withFooter` or not), not by matching `location.pathname` against a list. Auth guards are layout routes too (`<Route element={<ProtectedRoute />}>` around the protected pages). A new route therefore picks up the right chrome and guard from where it's placed in `AppRoutes.tsx`. Trade-off: the Navbar remounts when moving between the two shells (e.g. login → draft), which only resets its menu/modal state. Both already close on navigation.

### 013 — Server scaffold conventions (2026-12-03)
- **ESM + NodeNext.** `"type": "module"`, `module`/`moduleResolution: NodeNext`, so relative imports end in `.js` (they resolve to the `.ts` file in dev and tests). `tsx watch` runs the source directly in dev (no build step, fast restarts). `tsc` only builds for prod. `tsconfig.json` type-checks `src` + `tests` without emitting, `tsconfig.build.json` emits `src` → `dist`.
- **Env.** `config/env.ts` loads `server/.env` with Node's built-in `process.loadEnvFile()` (hence Node ≥ 20.12, no dotenv), skipped under tests. Empty values count as unset, so a copied `.env.example` is valid. `CLIENT_ORIGIN` defaults to `http://localhost:5173` except in production, where it's required.
- **Response format.** Success is `{ data, meta? }`. Errors are `{ error: { code, message, details? } }`, with `code` an UPPER_SNAKE string the client can switch on. Throw `AppError` (or its `notFound()`/`conflict()`/… helpers) for expected failures. Zod errors (from `validate` or thrown) → 400 `VALIDATION_ERROR` with `details: [{ path: "body.email", message }]`. Malformed JSON → 400 `INVALID_JSON`, oversized body → 413. Anything else → 500 `INTERNAL_ERROR` with a generic message. `stack` is added to 5xx bodies outside production only.
- **No async wrapper.** Express 5 forwards rejected promises from handlers to the error handler (covered by a test), so routes are plain `async` functions.
- **`validate()` replaces `req.query`** with `Object.defineProperty`, because Express 5 makes `req.query` a getter. Body and params are assigned normally.
- **Modules.** Each module exports a `Router`; `src/routes.ts` mounts them under `/api/v1`. Shared helpers live in `src/lib/`.
- **Tooling.** ESLint config is plain `eslint.config.js` (a `.ts` config would need `jiti`). `.prettierrc` matches the client's minus the Tailwind plugin. `pino-pretty` is a dev dependency, only loaded when `NODE_ENV=development`. Server lint-staged config is `server/.lintstagedrc.json` (`src` + `tests`). The root hooks run the client step then the server step (supersedes the last line of 010).

### 014 — Mongoose models and DB conventions (2026-12-03)
- **Detailed positions.** `Player.positions` uses FC-style positions (`GK, RB, RWB, CB, LB, LWB, CDM, CM, CAM, RM, LM, RW, LW, CF, ST`), primary first, not the client's `GK/DEF/MID/FWD`. Formations like 4-2-3-1 and chemistry need the detail. `positionGroup()` maps them to the four groups until the client moves over. The seed script must produce these values.
- **Enums as `as const` arrays** in `<module>.constants.ts` (positions, card variants, formations, squad modes/visibility). Zod request schemas will reuse the same arrays, so validation and the DB can't drift.
- **Types from schemas.** `InferSchemaType<typeof schema>`, no hand-written interfaces that can go stale.
- **Serialisation.** Every schema uses `toJSONOptions()`: `id` instead of `_id`, no `__v`, plus per-model hidden keys (User hides `passwordHash`, `googleId`). `passwordHash` is also `select: false`, so auth code must ask for `+passwordHash`.
- **Constraints in the DB.** Unique `email` (stored lowercase), `Player.slug`, `RefreshToken.tokenHash`. `googleId` is unique only when present (partial index, not `sparse`). Refresh tokens are deleted by a TTL index on `expiresAt`. Squad slots: ≤ 11, no repeated `slotId`. `ovr`/`chemistry` are stored but always computed server-side.
- **Startup.** `MONGO_URI` is required outside tests. The server connects before listening and exits if MongoDB can't be reached within 5s (a crash-looping container beats a half-alive API). Indexes are built by Mongoose `autoIndex` on first model use. Revisit (`syncIndexes()` in a script/deploy step) once the data is large.
- **Errors.** Mongoose/driver errors a client can cause are mapped in `lib/db/mongoErrors.ts`: `ValidationError` → 400 `VALIDATION_ERROR`, ObjectId `CastError` → 400 `INVALID_ID`, duplicate key (11000) → 409 `CONFLICT` with the field names but not the values. Anything else (e.g. lost connection) stays a 500.
- **Model tests need no DB.** They check `validate()`, `toJSON` and the declared indexes. The real DB check for this item was done by hand. DB-backed tests (mongodb-memory-server) come with the Tests item.

### 015 — Auth implementation details (2026-12-03)
Builds on 004 (unchanged: access token in memory, rotating refresh token in an httpOnly cookie, family reuse detection).
- **Opaque refresh tokens, not JWTs.** 32 random bytes (base64url), stored only as a SHA-256 hash. Every refresh needs a DB lookup anyway (rotation, revocation), so a signed JWT would add nothing. `JWT_REFRESH_SECRET` is gone. Only `JWT_ACCESS_SECRET` remains (HS256, issuer `squad-draft-api`, `sub` = user id, 15m).
- **Cookie.** `refresh_token`, httpOnly, `Path=/api/v1/auth` (never sent to other routes), `Secure` in production, SameSite from `REFRESH_COOKIE_SAMESITE` (default `lax` per 004). Lax only works if client and API share a *site*. localhost is fine, and so is `app.example.com` + `api.example.com`, but `*.vercel.app` + `*.onrender.com` is not. Before deploying (Phase 4) either serve both under one domain or a Vercel rewrite, or set `none` (which forces `Secure`).
- **Rotation is atomic and strict.** `findOneAndUpdate({ tokenHash, revokedAt: null, expiresAt > now })` revokes the presented token. Of two concurrent refreshes with the same token, one gets 401 `REFRESH_TOKEN_REUSED` and the family is revoked. The client interceptor therefore **must single-flight `/auth/refresh`** (one in-flight promise shared by all queued requests). No grace window for now.
- **Logout** revokes the token's whole family (that login on every tab), clears the cookie, and always answers 204. It needs no access token, since the access token may already have expired.
- **Responses.** register (201) / login / refresh all return `{ data: { user, accessToken } }` and set the cookie, so the client can restore a session on page load with one `/auth/refresh` call. `/auth/me` returns `{ data: { user } }`. Error codes: `INVALID_CREDENTIALS` (same message and similar timing for unknown email vs wrong password, via a dummy bcrypt compare), `EMAIL_TAKEN`, `UNAUTHORIZED`, `TOKEN_EXPIRED` (lets the client tell "refresh" from "log in"), `REFRESH_TOKEN_INVALID`, `REFRESH_TOKEN_REUSED`. Failed refreshes also clear the cookie.
- **Passwords.** 8 chars minimum, 72 *bytes* maximum (bcrypt's limit, rejected rather than silently truncated). bcrypt cost 12, 4 under tests. Login doesn't apply length rules.
- **Libraries.** `jsonwebtoken` (the "JWT" row of STACK), native `bcrypt`. Tests use `mongodb-memory-server` (already in STACK) via `tests/helpers/db.ts`, one in-memory server per test file, emptied after each test. The first run downloads a MongoDB binary to `~/.cache/mongodb-binaries`.
- **`req.auth`.** `requireAuth` sets `req.auth = { userId }` (typed in `src/types/express.d.ts`). Handlers read it via `authUserId(req)`.
- **Module split** (after a code-quality review). `accessToken.ts` signs and verifies JWTs and is pure. `refreshTokens.ts` is the only code that touches `RefreshTokenModel`: `issue`, `consume` (atomic spend + reuse detection), `revokeFamily`, `revokeFamilyOf`. Hashing stays private to it. `auth.cookies.ts` owns reading, setting and clearing the cookie. The service only orchestrates users and sessions. `isDuplicateKeyError()` in `lib/db/mongoErrors.ts` is the one place that recognises a Mongo 11000.
- **Env.** `MONGO_URI` and `JWT_ACCESS_SECRET` are plain required strings with no test exemption and no fallback secret in app code. `vitest.config.ts` supplies test values. This supersedes "required outside tests" in 014.

### 016 — Player search and pagination (2026-12-03)
- **Keyset cursor, not skip/offset.** `/players` sorts by `(rating desc, _id desc)` and the cursor is that pair from the last row, base64url-encoded (opaque to clients). Pages stay stable while players are added and cost the same at any depth. A bad cursor is a 400 `VALIDATION_ERROR` on `query.cursor`. There's no total count (infinite scroll doesn't need one).
- **Indexes follow the sort.** Every Player index ends in `rating: -1, _id: -1`: `{rating,_id}`, `{positions,rating,_id}`, `{nation,rating,_id}`, `{league,rating,_id}`. A group filter (`DEF` → 5 positions) becomes a `SORT_MERGE` of index scans, still with no in-memory sort. Combined filters use one index and filter the rest (fine at a few thousand players).
- **`q` is a word-prefix regex on a folded name, not `$text`.** The text index only matches whole words ("mbap" finds nothing) and isn't accent-insensitive for names like "Ødegaard", which is wrong for a search-as-you-type picker. So it's dropped. `Player.searchName = toSearchName(name)` (lowercase ASCII, accents stripped, apostrophes removed, other punctuation → spaces) is set in a `pre("validate")` hook and hidden from JSON. `q` is folded the same way and matched as `(^| )q`. The regex can't use an index, but it runs after the indexed filters on a small collection. If that changes, the fallback is Atlas Search or a prefix-token array. Writes that skip validation (`bulkWrite`, `updateOne`) must set `searchName` themselves.
- **Positions.** `position` accepts a detailed position or a group and matches any of a player's positions, not just the primary one, so a CB/RB shows up for both slots.
- **`/players/:id` takes an ObjectId only.** No slug lookup. A malformed id reaches Mongoose and maps to 400 `INVALID_ID` (014), so no params schema is needed.

### 017 — Player seed pipeline (2026-12-03)
Fills in 008's "source TBD".
- **Data: Kaggle "EA Sports FC 24 complete player dataset" (stefanoleone992), `male_players.csv`.** It has every field the model needs for ~18k players. It's EA's rating data scraped via sofifa, which is fine for a portfolio project but not for a commercial one. 008 lets us curate the values later. The file isn't committed: it goes in the gitignored `server/data/`.
- **Images: TheSportsDB cutouts, not the CSV's `player_face_url`.** Those are EA's face renders, which CLAUDE.md rules out. TheSportsDB is searched by the full (Latin-script) long name, then the display name, and a result only counts if it's a male footballer with the **same date of birth** (names differ too much between sources to compare). The free key returns one hit per search, which is why surname queries were dropped. Players without a match get one shared silhouette (our own SVG, uploaded once as PNG).
- **Cloudinary is required for a real seed** (`CLOUDINARY_URL`), and `--dry-run` skips it. public_id = `squad-draft/players/<slug>`, stored URL = `secure_url`. Seed-only env vars are parsed by the script, not by `config/env.ts`, so the API never needs them.
- **Resumable and idempotent.** Lookups and uploads are cached by slug in `server/data/.seed-cache.json`, saved after every batch and on Ctrl+C. An upload repeats only if the source URL changed. A failed lookup isn't cached. Players are upserted by slug `<display-name>-<sofifa id>` with `$set`, so `_id`s stay stable and players dropped from a later run aren't deleted (squads may reference them).
- **Mapping.** Name = "Lionel Messi" (long name's first word + short surname) when the initial matches, else the FC short name. GKs store DIV/HAN/KIC/REF/SPE/POS in `pac..phy` (FC's card order). If `goalkeeping_speed` is empty it falls back to `movement_sprint_speed`. Nation codes come from `Intl.DisplayNames` (deprecated aliases skipped) plus overrides for FC names and the `gb-eng`-style home nations. Rows without a club, a known nation/position or the face stats are skipped and counted in the log. `price = round(10 × 1.1^(rating − 60))`, at least 1 (60 → 10, 80 → 67, 90 → 174), as a placeholder until budget mode tunes it.
- **No CSV library.** A ~60-line streaming RFC 4180 parser (tested on quotes, embedded newlines, CRLF, BOM and arbitrary chunk splits) instead of a new dependency.

### 018 — Squads API rules (2026-12-03)
- **Server-owned slot ids.** `FORMATION_SLOTS` (squad.constants.ts) lists each formation's slot ids and drawn position, keeper → attack, left → right (`gk, lb, lcb, rcb, rb, lcm, cm, rcm, lw, st, rw` for 4-3-3). A squad's slot ids must belong to its formation. The client's v1 `slot_*` ids get mapped in the client Squads item, and pitch coordinates stay a client concern (Phase 2).
- **Positions are not enforced in free mode.** Any player can fill any slot. Chemistry (Phase 2) is where playing out of position costs something. Draft mode validates its own picks.
- **Computed, not trusted.** `ovr` = rounded average rating of the picked players (0 when empty, same rule as the client's `averageRating`; FC's weighted team rating can replace it later). `chemistry` = 0 until `calcChemistry()`. `mode` is always `free` here (draft squads come from `/drafts/:id/finish`). Bodies are `strictObject`, so sending any of these is a 400. A formation change without `slots` re-checks the stored slots, so the client must send fitting slots along with it.
- **Visibility and ownership.** `GET /squads/:id` uses `optionalAuth`: no header means anonymous, but a bad or expired token is still a 401 (so the client refreshes instead of silently getting the anonymous view). Someone else's private squad is a 404 everywhere, so private ids can't be probed. Changing someone else's *public* squad is a 403. Share links only work for public squads (default is private, per the model). The client should offer "make public to share".
- **No pagination on `/squads/me`.** Capped at 100 squads per user instead (409 `SQUAD_LIMIT_REACHED`). The `{owner, createdAt}` index already supports a keyset cursor if the cap ever goes.
- **Response shape.** Every squad response populates `slots[].player` (full public player) and `owner` with `name avatar` only, never the email.

### 019 — Auth rate limiting (2026-12-03)
- **Per IP, per route, before validation.** register 5/hour, login 10/15 min counting only responses ≥ 400 (`skipSuccessfulRequests`), refresh 30/15 min (every tab refreshes on load and on token expiry). Logout and `/me` aren't limited: logout is harmless and `/me` needs a valid access token. IPv6 clients are grouped by /56 (library default). Keyed by IP only, not IP + email: per-account limits would let anyone lock a known email out.
- **Redis in production, memory in dev.** `REDIS_URL` is required when `NODE_ENV=production` (several instances must share counters). Locally it's optional and the API warns that limits are per process. Keys are `rl:<rule>:<ip>` with the window as TTL.
- **Fail open.** If Redis drops, the limiters let requests through and log (`passOnStoreError`) rather than lock everyone out of login. ioredis runs with `enableOfflineQueue: false` so commands fail at once instead of stalling requests until Redis returns. Startup still fails fast if Redis is unreachable, like MongoDB.
- **429 uses the normal error shape** (`RATE_LIMITED`, `details.retryAfter` seconds) so the client needn't read headers. CORS doesn't expose `Retry-After`. The draft-8 `RateLimit` headers are still sent.
- **`TRUST_PROXY`** (number of proxy hops, default 0) sets Express `trust proxy`. Behind Render it must be 1, or every request shares the proxy's IP and one bucket. Left at 0, a spoofed `X-Forwarded-For` is ignored.
- **`createApp({ redis, rateLimit })`.** Limiters are built per app (each needs its own store), so the auth router became `createAuthRouter(limit)`. Tests that hit auth routes many times pass `rateLimit: false` explicitly, instead of a hidden test-env switch.

### 020 — Refresh for a deleted user (2026-12-04)
- **`POST /auth/refresh` checks that the user exists.** After the token is spent, the owner is looked up, and a missing user is a 401 `USER_NOT_FOUND` ("User does not exist"), so the client can tell "account gone" from "session expired" (`REFRESH_TOKEN_INVALID`).
- **401, not 404.** Like every other failed refresh, the session is over, so the client's refresh interceptor signs out on any 401 from `/auth/refresh`. The cookie is cleared as usual.
- **No family revoke.** `consume()` has already spent the family's only live token, so revoking the family did nothing. The user's other logins hit the same check on their next refresh.
- **`GET /auth/me` returns the same error.** Both go through one `requireUser()` in `auth.service.ts`, so a deleted user is `USER_NOT_FOUND` everywhere (was `UNAUTHORIZED` "User no longer exists" on `/me`). Adds to the error codes in 015.


### 021 — Env examples (2026-12-04)
- **Client: `VITE_API_URL` in `client/.env.local`.** It's the full base URL including `/api/v1` (`http://localhost:4000/api/v1`), so the axios instance uses it as is. `.env.local` rather than `.env` because Vite loads it in every mode and it is the usual "local only" file (both are gitignored). It's typed in `src/vite-env.d.ts` as optional, and the axios item decides the fallback. It's a build-time value on Vercel. No proxy: `localhost:5173` and `localhost:4000` are the same site, so the `lax` refresh cookie works (015).
- **Server: a test keeps `.env.example` honest.** `env.test.ts` parses the file with Node's `util.parseEnv`, fills in `JWT_ACCESS_SECRET` and expects `parseEnv()` to accept it and every key the API reads to be listed. Seed-only vars (`CLOUDINARY_URL`, `THESPORTSDB_API_KEY`) stay in the same file, under their own heading.

### 022 — API client (2026-12-04)
- **One axios instance in `lib/api/`, access token in a module variable.** Not Redux (it's not UI state, and the interceptor must read it outside React) and never localStorage (XSS). A reload has no token, so the session comes back through `refreshSession()` and the cookie.
- **Refresh only for requests that sent a token.** A 401 without one means "signed out", and a 401 from login/register/refresh/logout is the real answer. That avoids a refresh on every anonymous 401 and any loop through `/auth/refresh` itself.
- **One refresh at a time, and nothing sent with a dead token during it.** Refresh tokens are single-use, so a second concurrent refresh would look like reuse and revoke the family (015). `refreshSession()` keeps one promise, the request interceptor waits on it, and a 401 for a token that has since been replaced is just resent.
- **Only a 401 from `/auth/refresh` ends the session.** A network error or 429 leaves the token alone and the original 401 goes to the caller. The UI learns about the end through `onSessionExpired()`, so `lib/` doesn't import the store or the query client.
- **Production default `/api/v1` (same origin).** Matches the Vercel-rewrite option in 015, which keeps the `lax` cookie first-party. `VITE_API_URL` overrides it.
- **Query defaults.** `staleTime` 30s. No retry on 4xx, since it would fail the same way (and a retried 429 makes it worse). Mutations never retry, as they aren't all idempotent.
- **Client tests: Vitest with a fake axios adapter** (no MSW, not in STACK). Testing Library comes when components get tests.

### 023 — Client session (2026-12-04)
- **The user is query data, not Redux.** `["session"]` holds `User | null` with `staleTime: Infinity`. Login, register, logout and expiry write it with `setQueryData`, so it's never refetched. No `authSlice` (CLAUDE.md: server data never in Redux).
- **Restore by refreshing.** After a reload there's no token, so `loadSession()` calls `/auth/refresh`, and the cookie says whether there's a session. The cost is one 401 per signed-out page load. A readable "has session" cookie would avoid it, but it would need server changes and can go stale.
- **An unreachable API counts as signed out** (after the query's network retries). The login form then shows the network error, instead of the app hanging on a splash.
- **Redirects live in the guards.** `ProtectedRoute` sends `state.from` to `/login`, and `PublicRoute` sends a signed-in user to `from ?? "/draft"`. The forms only set the session, so the redirect logic is in one place.
- **Sign-out clears every query but `["session"]`**, then sets it to `null`. Removing the session query too would orphan its mounted observers, which would never see the `null`.
- **v1 localStorage accounts are deleted on startup.** They held plaintext passwords and can't be migrated (no hashing on the client, and those emails were never verified).

### 024 — Squads and players from the API (2026-12-04)
- **The picker moved to `/players` in this item.** The server only accepts squads of real Player ids, so the local `worldcup_players.json` (ids like `eng_1`) couldn't be saved. The picker change is the minimum: one position group, best first, a "Load More" button. Search, filters, infinite scroll and skeletons stay with the Phase 2 picker item.
- **Client slot ids renamed to the server's** (`slot_st` → `st`, `slot_cm1/cm2/cam` → `lcm/cm/rcm`) rather than mapped on save, so `PitchSlot.id` is the `slotId` everywhere.
- **Draft picks stay in Redux as player snapshots.** They are UI state until saved. Saved squads are query data (`squadKeys.mine`, `squadKeys.detail(id)`), and mutations update both caches from the response instead of refetching.
- **`/squad/:id` is a public route.** The API already decides visibility (others' private squads are 404), so the client doesn't guard it. The page can't tell "private" from "deleted", and shows one "not found" message for both.
- **The session load starts in `initAuth`, not on first render.** With the viewer outside the guards, its request could otherwise go out before the refresh started and reach the API signed out. The request interceptor already waits on an in-flight refresh (022).
- **Old localStorage squads are deleted, not migrated.** They reference the old local player ids, which don't exist on the server.

### 025 — Visual direction and design tokens (2026-12-04)
- **Direction: "stadium at night", refined, not replaced.** Studied the local mood board (7 images) and three Inspo design systems (xbox.com, shortwave.com, beardmeatsfood.co.uk). Kept black + electric blue + Outfit/Kodchasan. Three changes, picked by the user at intake: the blacks are **blue-tinted** (`#070a12` → `#212c46` in five layers) so the blue reads as light; a second accent, **volt** `#d4ff3a`, is reserved for the single primary action and "live/new" (the references' most consistent gaming move); fonts unchanged, with an opt-in `display-sport` utility (900, synthesised italic, uppercase) for hero lines instead of adding a condensed face. Two fresh-context critic passes asked for a condensed font; declined per the intake answer. Revisit with the landing redesign if `display-sport` isn't enough.
- **Brand fill `#2f6bff` → `#2a63f6`.** Visually the same, but white text goes from 4.50 to 4.98:1. Blue text uses `--brand-bright` (`#6b97ff`), never the fill colour.
- **Token file shape.** Raw colours are `:root` custom properties (plain CSS, e.g. card variants, can use `var(--surface)`), exposed via `@theme inline` (`bg-surface`, `text-dim`). Fonts, radii and shadows sit in `@theme static` with real values, so their vars always exist even when no utility uses them. Type scale and easings use Tailwind namespaces (`text-h1`, `ease-glide`). z-index and durations have no Tailwind namespace and are used as `z-(--z-modal)` / `duration-(--dur-base)`.
- **No overrides of Tailwind's stock scale.** New names (`rounded-panel`, `shadow-e2`, `text-title`, `font-ui`) instead of redefining `rounded-lg`, `shadow-md`, `text-sm` or `font-sans`, so the not-yet-redesigned pages render pixel-identically (checked against `main`). Pages switch over as their redesign items land.
- **shadcn set up by hand, not `shadcn init`.** Init would have added Inter, the `cn` and `shadcn` packages, `next-themes` (for sonner), and global `* { border-color }` / `body { bg }` base styles that change every existing page. Instead: a hand-written `components.json` (style `radix-vega`), generated component files copied in, our own `cn` (clsx + tailwind-merge, configured with our font-size/radius/shadow names so `cn("text-h1", "text-dim")` keeps both), and only the five Radix state variants the components use. Sonner is fixed to `theme="dark"`. The components are ours to edit: radii/z-index/shadows from tokens, explicit `border-line-strong` where they relied on the global base rule, and `transition-all` narrowed to transform/opacity/filter (CLAUDE.md motion rule).
- **shadcn's `accent` ≠ our accent.** shadcn uses `accent` for the subtle hover surface, so `--accent` maps to `--surface-3`; our accent colour is called `volt`.
- **Dark only via `class="dark"` on `<html>`.** The `dark:` variant matches `.dark *`, so shadcn's dark styles always apply. No existing code uses `dark:`.
- **Reduced motion is handled in tokens.css** by pinning tw-animate-css's enter/exit scale, translate and rotate to identity, so every primitive's zoom or slide becomes a plain fade.
- **ESLint:** `react-refresh/only-export-components` is off for `src/components/ui/**`, where shadcn exports `buttonVariants` and friends.
- **`/dev/design` is dev-only.** Registered only when `import.meta.env.DEV`; Vite folds that to `false` in production, so the route and its lazy chunk aren't in `dist` (checked by grepping the build).

### 026 — PlayerCard base (2026-12-04)
- **Sized in em.** The root sets `font-size: calc(var(--card-w) / 10)` and every part is in em, so one layout serves `mini`/`sm`/`md`/`lg` by changing `--card-w`. `mini` hides flag and stats and shows only the surname.
- **Tilt without re-renders.** `usePointerTilt` keeps state in refs and writes CSS variables on the card root (at most once per frame). On enter only the scale springs (`spring.press`), so pointer moves keep driving rotation; on leave everything springs back (`spring.soft`) via Motion's `animate(0, 1)` + an interpolation (`mixTilt`). It's off unless `(hover: hover) and (pointer: fine)` matches and reduced motion is off. `interactive` defaults to on except for `mini`.
- **Glare moves, never repaints.** `.card-glare` is a 2× radial spot translated with `--px/--py` (extra 0–1 vars next to the spec's `--mx/--my` percentages) and faded with opacity, per the transform/opacity/filter rule. Variants that need pointer-driven `background-position` (Prism holo) will be the deliberate exception, limited to `md`/`lg` and paused off-screen.
- **Tilt lives on an inner `.card-tilt`, not the root.** The root is the `motion.div` that owns `layoutId`, so Motion's layout transforms and our tilt transform never fight. `faceDown` adds 180° to the same transform; the back face is only rendered when `faceDown` is passed, so pitch and picker cards don't carry it.
- **Contrast over the face gradient.** The highlight comes from the top-right and ends by 20%, so rating and position sit on the base colour, and the bottom shade is per variant (`--card-shade` 35% for light-ink tiers, 10% for dark-ink ones) so the stats keep contrast. Estimated worst case 4.88:1 (forged, position label). Each variant item re-checks its own card.
- **Names and stats.** `cardName`: whole name up to 13 characters, else initial + surname(s), else initial + first surname ("T. Ibarrondo"); CSS ellipsis as a last resort. Keepers get DIV/HAN/KIC/REF/SPE/POS in the same six slots, matching the seed (017).
- **No external avatar on cards.** A missing or broken cutout shows the player's initials (no ui-avatars request). `PlayerTile` keeps its old fallback until the pitch redesign replaces it.
- **Preview on `/dev/design`** for now; the `/dev/cards` playground (own TODO item) replaces it.

### 027 — Card shapes and the first materials (2026-12-04)
- **Shapes are CSS polygons keyed by `data-shape`**, not per-variant rules, so variants sharing a silhouette (Forged + Chrome, later Prism/Frost/Nation) share one outline. A shape with no rules falls back to the base rounded rect, so unbuilt variants keep working.
- **Frame = two clipped layers.** `.card-face` is clipped to the outline and painted with `--card-rim`. `.card-front::before` uses the same polygon with `--i: var(--frame-w)`, painted with the face. Each polygon is written once in terms of `--i`, and the chamfer/taper points carry correction factors (0.414 for 45°, 0.72/1.055 for the pointed taper at 88% on 5:7) so the inner line stays parallel. A hairline (Crown's emboss) is one polygon with a hole: the outer path, then the inner one traced backwards. `path()` was ruled out because it only takes px, which would need one path per size.
- **Shadows move to `filter: drop-shadow` on the root** for shaped cards, because `clip-path` cuts box-shadows. The selected ring is four zero-blur drop-shadows (one per direction) plus the glow. The filter is on the root, outside the `preserve-3d` element, so the flip still works.
- **Pointer-driven materials move, they don't repaint.** Chrome's conic reflection is a 200% layer translated and rotated from `--px/--py`, instead of a `conic-gradient(at var(--mx) var(--my))` that repaints each frame. Chrome/Crown shine sits at `z-index: 0` (under art and text), so it never lowers text contrast.
- **The streak is its own element**, rendered only for variants with `layers.streak`. It transitions only while hovered, so it snaps back off-card unseen, and it hangs off `data-tilt`, so it's off on touch and with reduced motion without a separate media query.
- **Contrast is measured, not estimated**: text hidden, card screenshotted, ink compared with every pixel under each text box. The 5th percentile is the number that counts, since box edges touch the frame or emboss line where no glyph sits.

### 028 — Prism and Obsidian (2026-12-04)
- **New shapes are em polygons on the 10×14em card**, not percentages. `font-size` is `--card-w / 10` and the ratio is fixed, so em coordinates are exact at every size and each vertex's inset factor (its miter for 1em of inset on both edges) can be computed once. That's what keeps the inner frame parallel on the curved-looking `shield` point without hand-tuned factors.
- **Prism's holo blends with `overlay`, not `color-dodge`** (CARD_DESIGNS said dodge). On a light gold base dodge clipped the rainbow to near white; overlay keeps the gold and shows the colours. The spec's `filter: brightness() contrast()` tied to `--hyp` became opacity tied to `--hyp`, so the per-frame change stays on the compositor. The mask sits on a static wrapper and only the inner rainbow moves, otherwise the mask would move with it.
- **Idle loops need `data-ambient`**: set when the card is on screen (Motion `useInView`, 120px margin), reduced motion is off and the size isn't `mini`. Embers and Prism's touch drift only animate under it, which covers DESIGN.md's "pause off-screen effects" in one place for later variants (Neon's border, Frost's sparkles).
- **Obsidian's rim light lives under the face** (`z-index: -1` inside the clipped front), so the face covers it and only the frame shows it. No extra clip path needed. The rim is antique gold at rest so the light has room to brighten it.
- **The reveal thud animates the front face's scale** with Motion and `spring.thud`, not the root (Motion owns the root's transform for `layoutId`) and not `--s` (the tilt hook owns it). It's per-variant (`revealThud` in `CARD_VARIANTS`) and fires only on a `faceDown` true → false change.

### 029 — The last five card variants (2026-12-04)
- **Every per-frame effect moves a layer instead of repainting one**, so three spec techniques were swapped: Neon's border spins a rotated conic square instead of animating `@property --angle`; Frost blurs a static copy of the cutout instead of using `backdrop-filter`; Nation's flag waves by bobbing 12 slices of the banner out of phase instead of a `clip-path`/SVG-displacement wave. Each slice shows its own part of one continuous banner via `background-size: N×100%` and `background-position: i/(N−1)`.
- **Nation ink is computed, not configured.** `nationTheme()` picks white or near-black, whichever contrasts more with `--n1`, and a test checks every palette entry passes AA. Dark-ink nations also get `--card-shade: 8%` inline so the face doesn't darken under the text. Palette colours are set inline on the card and read in `nation.css`; the `--tier-nation*` tokens are plain fallbacks, because a `var(--n1)` in a `:root` token resolves on `:root`, before any card's inline value exists.
- **Optional layers are opt-in by `CARD_VARIANTS` flags** (`backdrop` with a slice count, `sparkles`, `echo`, `watermark`), the same way as `streak`/`embers`, so a variant only renders the DOM it styles. Backdrops are a static clipping box with moving children, which keeps masks/clips still while content moves (same idea as Prism's holo).
- **Reveal motion is per variant** (`reveal: "thud" | "pop" | "flicker"`, `useRevealMotion`). Flicker animates opacity, which Motion hands to WAAPI, so it runs on the compositor and never shows in `style`.
- **Marble's rating uses system serifs** (Iowan Old Style / Palatino / Georgia) instead of adding a web font, since STACK only lists Outfit and Kodchasan.
- **Contrast measurement hides glyphs, not elements.** Hiding with `visibility` also hid backgrounds that belong to the text (Halftone's caption bar, the initials circle) and gave false failures. Text colour is now set to transparent, and the initials circle is sampled inside the circle, not its square box.

### 030 — `/dev/cards` playground (2026-12-04)
- **State in the URL, not React state.** QA scripts and contrast checks can open an exact view (`?v=obsidian&s=lg&rm=on`) without clicking through it.
- **Reduced motion is forced through `MotionConfig`.** Card hooks read `useReducedMotionConfig()` instead of `useReducedMotion()`. Without a `MotionConfig` it's the same OS setting; with one, the playground (or a future in-app setting) can force it on or off. Card CSS keys off `data-tilt`/`data-ambient` (set from JS), not the media query, so the override covers the CSS loops too.
- **`/dev/design` no longer previews cards.** One place for card QA; the design sheet links to it.

### 031 — Formations as data (2026-12-04)
- **Slots carry coordinates, not rows.** Each `PitchSlot` has `x`/`y` in % of an inset slot area, and `Pitch` absolutely positions them. Rows can't draw staggered shapes (4-1-2-1-2's diamond, 3-5-2's deeper CDM), and drag/swap and chemistry lines (next items) need a point per slot anyway. `FormationLine` is gone.
- **Slot ids and positions stay the server's.** The client copies the server's `FORMATION_SLOTS` (no shared package yet, DECISIONS 001) and a client test imports `server/src/modules/squads/squad.constants.ts` at runtime to catch drift. It's a runtime `import()`, so `tsc` and the Vercel build never reach outside `client/`. That changed 4-3-3's `cm` from CAM to the server's CM.
- **Switching formation never drops a player.** Same slot id → stays; the rest fill free slots keeper → attack, left → right, preferring their own line. FC moves players by position too; dropping picks on a click would be worse than an imperfect placement, and drag/swap will let the user fix it.
- **Fixed-aspect tiles.** Coordinates only work if every slot has a known size, so filled and empty tiles share one aspect ratio and a width clamped to the pitch. The pitch is `h-150`/`190`/`210` and the slot area is inset by about half a tile. Layout was checked with a script that measures every tile pair for overlap at 390/768/1440px.


### 032 — Pitch drag and drop (2026-12-04)
- **`@dnd-kit/core`, not `@dnd-kit/sortable`.** Slots are fixed positions, not a list, so each slot is a droppable and each card a draggable. Draggable ids are **player** ids, droppable ids slot ids: after a swap the dragged player's node is in the new slot, so the overlay's drop animation settles there instead of back where it started.
- **Collision: the slot under the pointer, else nothing.** `pointerWithin`, so letting go off the pitch cancels instead of snapping to the nearest slot. The keyboard has no pointer and uses `closestCenter`.
- **Arrow keys jump between slots.** dnd-kit's default moves 25px per press. A custom coordinate getter (`pitchKeyboard.ts`) picks the nearest slot in a ~63° cone, sideways distance counted double, and nothing at the edge.
- **Mouse and touch sensors, not the pointer sensor.** Touch needs a hold (180ms) so swiping over cards still scrolls the page; the mouse needs 6px so a click stays a click (opens the picker to replace).
- **Who animates what.** The dragged card is carried by the overlay, so it skips its `layoutId` flight on that drop; the displaced card flies. A card leaving its slot because it moved exits instantly (the flight shows it); only a removed card shrinks out. That is decided by an `AnimatePresence` exit variant that checks whether the player is still on the pitch.
- **Cards fill slots through container queries.** Slots are `@container` and `PlayerCard fluid` sets `--card-w: 100cqi`, so the em-based card scales with the pitch without a new size.

### 033 — Chemistry (2026-12-04)
- **Copied module, not a shared package.** `calcChemistry` lives in `server/src/modules/squads/chemistry.ts` (canonical) and `client/src/lib/chemistry.ts`. A client test fails unless the two files are byte-identical, so the file imports nothing. Same reasoning as formations (031): no workspace tooling yet (001), and Vercel builds only `client/`. When a second shared module shows up, move both to npm workspaces + `packages/shared`.
- **Our own rules, link-based.** Neighbouring slots are linked per formation (`FORMATION_LINKS`, 17–19 links, every slot 2–5). A link is 0–3: +1 same nation, +1 same league, +1 same club. A player's chemistry: 0 if out of position, else 1 for their own position (0 for a related one, e.g. CF at ST, RWB at RB, CDM at CM) plus 2 if their links average ≥ 1.5, or 1 if ≥ 0.75. Empty neighbouring slots count as 0, so chemistry only maxes out with a full XI. Squad total is the sum, max 33 (CONTEXT.md). Tunable in one file; any change is a server + client change by construction.
- **Links come with the chemistry, not the pitch.** The server has no slot coordinates, but it needs the links to score, so they live in the shared module, not next to the client's `x`/`y`.
- **Stored vs live.** The server computes and stores `chemistry` on every create, and on updates that change slots or formation (as with OVR). The draft page and the squad viewer compute it live from the picks, so squads saved before this change (stored 0) still show their real value. They store the right value on their next save.
- **Lines are `%` coordinates, not a viewBox.** A `viewBox="0 0 100 100"` stretched with `preserveAspectRatio="none"` needs `non-scaling-stroke`, and with that Motion's `pathLength` leaves the lines dashed. Percent lengths with no viewBox keep strokes in real pixels. A line is keyed by its slots and strength, so a new or changed link draws itself in. Strength shows as colour (`--chem-*`) and stroke width, so it doesn't rely on colour alone.

### 034 — Draft mode packs (2026-12-04)
- **Packs are drawn when opened**, not all at start: `POST /drafts/:id/open` draws one slot's pack from `hash(seed, slotId)`, stores it, and refuses a second open pack, so players can't browse ahead or reroll. Added `/current`, `/captain` and `/open` to the planned contract.
- **Captain first, then formation.** The client suggests the captain's slot (`bestSlotFor`) and the server only checks that the slot belongs to the formation (fit isn't enforced, same as free mode).
- **Rating bands, not raw rating weights**, so 90+ cards (walkouts) stay rare regardless of the pool's shape.
- **Reduced motion comes from Motion's config** (`useReducedMotionConfig` under `MotionConfig reducedMotion="user"`), not `gsap.matchMedia`, so cards and the reveal follow the same switch.

### 035 — Player picker (2026-12-04)
- **Side sheet, not a modal**: full width on mobile, `max-w-xl` from `sm`, so part of the pitch stays visible on desktop (DESIGN.md "side picker panel on lg+").
- **Position scope defaults to the slot's exact position** (`CB`), with "All DEF" and "All" one tap away. The old modal offered the whole line. Nation and league carry over between slots (nation/league XIs); search, scope and rating reset.
- **Nation/league options come from `GET /meta/nations|leagues`** (distinct values + counts, aggregated per request, `Cache-Control` 10 min). Not cached in Redis: about 1000 players aggregate in milliseconds. Revisit together with the `/players` Redis cache.
- **Infinite scroll uses an IntersectionObserver on the scroll box with a visible "Load more" button as its sentinel**, so keyboard users and failed observers still have a way to load more. Page size dropped from 48 to 24 (the server default).
- **Picker cards have `ambient={false}`** (new `PlayerCard` prop): they tilt on hover but run no idle loops. This is how dense grids respect DESIGN.md's limit of about 2 animating holo cards.
- **Candidates share the pitch card's `layoutId`** (`pitch-<id>`), so picking flies the card from the sheet into the slot.
- **Search text is sent only if it survives the server's fold** (`toSearchName`). Otherwise `q` is dropped instead of causing a 400.

### 036 — Player detail drawer (2026-12-04)
- **Sheet, not a page or route.** The drawer shows the `Player` it is handed (picker results, squad players), so there is no fetch and no `/players/:id` route yet. Add a deep link when something needs to share one.
- **Stacks on the picker** (nested Radix dialog) rather than replacing it, so Escape goes back to the results with filters and scroll kept. Its footer action picks straight from the drawer.
- **Recharts with its own animation off.** Recharts animates the polygon's points, which isn't `transform`/`opacity`. The chart grows in as one piece with Motion instead. Colours come from CSS on Recharts' class names, because SVG presentation attributes can't read our custom properties. `accessibilityLayer` is off (no tooltip to drive) and the chart is a `role="img"` with every stat in its label.
- **Lazy body.** `PlayerDetailBody` (and Recharts with it) is a `lazy()` chunk behind a skeleton, so the viewer and builder don't pay for the chart until a drawer opens.
- **Focus is returned by hand.** Radix restores focus only to a `SheetTrigger`. The sheet records the active element when it opens and refocuses it on close, unless the footer action ran (then the picker that is closing at the same time decides where focus goes).
- **The `lg` card keeps ambient loops on.** It's the only animating holo card on screen (picker cards have them off, pitch cards are `mini`), within DESIGN.md's limit of about 2.

### 037 — Landing page (2026-12-04)
- **Fictional showcase players, not API data.** The hero and card showcase render made-up players with our own SVG kit cutouts (`showcase.ts`), so the intro is deterministic, works with the API down, never shows real likenesses, and doesn't swap cards mid-animation.
- **Home is lazy.** It's the only eager route that would pull GSAP + SplitText + ScrollTrigger into the main bundle; lazy-loading keeps them out of every other page (Suspense fallback is a plain `bg-bg` screen).
- **No Skip on the hero intro.** DESIGN.md asks for Skip on long sequences; the hero is ~2.2s and never blocks: the actions are visible and clickable by ~1s.
- **SplitText `autoSplit` + tween returned from `onSplit`.** Line masks must match real lines after the webfont loads and on resize; autoSplit re-splits and keeps the tween's progress. Under reduced motion nothing is split (plain text, no aria rewrite).

### 038 — Page transitions, states, reduced motion (2026-12-04)
- **Route transition is a quick fade-through, not a slide.** `AnimatedOutlet` keys the page by pathname inside `AnimatePresence mode="wait"`: out 150ms fade, in 250ms fade + 12px rise. Short enough not to slow navigation; query-string changes don't replay it. New pages scroll to the top once the old one has gone; back/forward (POP) leaves the browser's restore alone.
- **The landing entry skips its own fade with `initial={false}` on the wrapper, not on `AnimatePresence`.** On `AnimatePresence` it blocks every Motion entrance and loop inside the first page (found in testing: the empty-state glyph never moved).
- **One root `MotionConfig reducedMotion="user"`.** Replaces the per-page copies (Home, DraftPlay, DraftPitch, picker, detail sheet), so PlayerCard and every Motion animation follow the OS on every page. `/dev/cards` still forces its own setting below it.
- **No Lottie yet.** DESIGN.md asked for Lottie in empty states, but there are no authored animations and third-party ones bring licence questions. Empty states use a lucide glyph that bobs (Motion, transform only). Add dotLottie when we have our own files.
- **A route error boundary inside the transition wrapper**, keyed by path, so a crash or a failed lazy chunk (usually a stale tab after a deploy) shows a Reload instead of a blank page, and the navbar stays.
- **Legacy `transition`/`transition-all` classes narrowed to `transition-transform`** across older pages (colours now snap on hover, the `active:scale` press still animates), per the transform/opacity/filter rule.

### 039 — UI v2: a gamified redesign as its own phase (2026-12-07)
Phase 2 delivered working systems, but the result still reads as the v1 site with new parts bolted on, and five of the ten card designs can't be reached in the real app. Rather than patching pages one by one inside Phase 3, **Phase 2.5** redesigns the whole UI first.
- **Keeps:** every API contract, Redux/Query split, card component contract (`PlayerCard` props, variant CSS files), chemistry/formation/draft logic, tests. Visual layers get replaced, logic doesn't.
- **Replaces:** DESIGN.md "Direction" and any tokens the new direction needs (the first 2.5 item supersedes the visual parts of 026/037/038 where it says so), page layouts, navbar/footer, animations.
- **Navigation:** About leaves the navbar and moves to the footer. Mobile gets a bottom tab bar.
- **Themed cards:** chosen by data rules + a per-squad theme, not only by an explicit DB field (see CARD_DESIGNS "Themed variant rules"). This item is the only one in 2.5 that may change the server.
- **Sounds:** optional, Web Audio (no new dependency), muted by default.
- **Order:** direction first, so every later item builds on the same tokens and component language. Phase 3 starts after 2.5.

### 040 — Visual direction v2: "Matchday menu" (2026-12-07)
The first Phase 2.5 item. It **supersedes the visual parts of 025** (direction, surface values, radii, the "glows only on hover" wording) and the "Direction" section of the Phase 2 DESIGN.md. Kept from 025: night-blue base, brand blue + one volt CTA per screen, light from above, colour lives on cards.
- **Game layer on the old base, not a new palette.** The references (R1 red/volt shooter, R4 navy gamestore, xbox) still argue for blue-black + volt. What made v1/v2 read as a website was shape, type and depth. So: chamfered HUD panels with lit rims, pressable keys with an underside, meters, a rank/rarity scale and a lit stage backdrop.
- **Barlow Condensed as a third face** (`font-display`) for menu titles, game keys, HUD labels and readouts. Outfit has no italic and is wide, so `display-sport` faked the slant. Barlow has real italics and tabular figures, and loads through the existing Google Fonts `@import` (no npm dependency). Kodchasan stays on cards (no card changes), Outfit stays for reading. `display-sport` stays until Home v2, because the landing layout depends on Outfit's widths.
- **Rank scale separate from card tiers.** Bronze/silver/gold/elite/legend are UI reward colours with AA inks. Tiers stay card art.
- **Chamfer rules.** `clip-path` clips rings, shadows and filters. Big shapes put the chamfer on background layers (focus outline outside, glow on a filter wrapper). Small self-chamfered controls (shadcn keys, badges, tab cells) use inset focus rings and a brightness hover. Outline/ghost buttons and inputs stay rounded.
- **shadcn sizes frozen.** Primitives changed look only (same heights/paddings/fonts), so un-migrated pages keep their layout. This was checked box by box against `main`. `GameButton` is the big main-action key; shadcn `Button` is the everyday control in the same key language.
- **Two critic rounds, then stop.** Critics kept asking for hero art and atmosphere. Those come with real page content in the later 2.5 items, not with the foundation.

### 041 — Themed cards in the real app (2026-12-07)
- **Stored rules at seed time, a computed weekly event at response time.** Icon/Future Star come from the dataset (age, potential), so they're stored on the player and the server stays the source of truth. In-Form changes weekly, so it's a hash of (ISO week, player id) in the Player `toJSON`: no cron, no writes, and every endpoint that returns players (list, squads, draft packs) agrees.
- **Future Star also takes potential ≥ 90.** The planned "gap ≥ 8" alone missed Pedri, Musiala, Wirtz and Gavi (gap 6–7). No curated legends list: the FC 24 data holds active players only and the age/rating rule already catches the obvious ones.
- **`--cards-only` seed flag** so an existing DB gets the rules without re-running image lookups or needing Cloudinary.
- **Halftone isn't a squad theme.** It marks the captain; a halftone squad would hide them.
- **Captain is a slot on the server, a player id in the builder.** Slots match the draft model and the API's `slots`; in the builder a player id survives drags, swaps and formation remaps without bookkeeping, and is turned into a slot on save (`slotOf`). The server drops a captain whose slot new `slots` empty, and rejects a `captainSlot` that isn't filled.
- **Variants are passed down as the existing `variant` prop**, not through a React context, so the picker sheet inside the builder keeps showing each player's own design.

### 042 — App shell v2 (2026-12-07)
- **No rank emblem in the HUD bar yet.** Users have `coins` but no rank or level, and showing a made-up rank would look like a real stat. The slot comes back when Phase 3 adds a rank.
- **The bar shows signed out too** (wordmark + Sign in). The old navbar disappeared when signed out, which left share links and the landing page with no way into the app. The Sign in key carries `from`, so a visitor on a share link lands back on it.
- **`/about` is public.** About is now linked only from the footer, which signed-out visitors see; behind the guard the link would just bounce them to `/login`. The page reads no user data.
- **Sign out moved into an avatar menu** (shadcn dropdown + dialog) instead of a bare link in the bar. The dialog returns focus to the avatar on cancel by hand, because it's opened from a menu item that no longer exists when it closes.
- **The Draft tab is the raised volt key on phones; the HUD bar lists Draft first.** Draft is the main mode, so it gets the one volt key (DESIGN.md: one volt key per screen). Home is the wordmark on desktop and a tab on phones.

### 043 — Home v2: the main menu (2026-12-07)
- **One hub for everyone, marketing below it only when signed out.** Visitors and players both land on the menu hub, so the first screen is the game, not an ad. Signed-out visitors still need a reason to sign up, so the card showcase and a closing sign-up panel stay under the hub for them. Signed in, `/` is a single screen. The old "How you play" section is gone; the hub tiles do its job.
- **Tiles link even when signed out.** Free build and My squads go to their routes, and `ProtectedRoute` sends the visitor to `/login` with `from`, so they come back to the mode they picked. The hero key goes to `/register` instead ("Start drafting"), since a new visitor is more likely new than returning; Sign in stays in the HUD bar.
- **My squads shows the real count** (`useMySquads({ enabled })`, the same query as Collection, so opening Collection afterwards is instant). Nothing is invented: no fake rank, level or "last played".
- **Community is a locked tile that isn't focusable.** It's a `group` with "Community: coming soon" as its name, not a disabled link, so keyboard users don't tab to a dead stop.
- **GSAP stays for the hero, Motion for the boot.** Motion's variants give the menu stagger (DESIGN.md). The deal/flip/burst sequence already worked in GSAP, and the letter slam needs SplitText, so the hero tile keeps one GSAP timeline. Home stays a lazy chunk.
- **The title slams in by letter, not by word.** "Draft" is one word. The chars skew in from the left, which suits the italic face; no line mask, because a mask would clip the italic overhang.

### 044 — Auth pages v2: one sign-in screen (2026-12-07)
- **Sign in and sign up are one screen with two tabs.** `/login` and `/register` stay separate routes (links, `from` redirects and the HUD bar's Sign in key keep working), but they share `AuthLayout` and one `AnimatedOutlet` transition key (`routeTransitionKey`). Switching tabs swaps only the form: the art and the tab rail stay put and the rail's raised cell snaps across, like a menu tab rather than a page change. The tabs are links with `aria-current`, not ARIA tabs, because each one is a URL.
- **`from` travels between the tabs.** Before, the "Create account" link dropped `location.state`, so a visitor who came from a share link and chose to sign up landed on `/draft` instead of the squad. The tab links pass `state` through and use `replace`, so Back leaves the auth screen instead of flipping between tabs.
- **Split layout from the A1/A2 references, our own art.** lg+: a title, the menu's card fan (`HeroFan`, face up, no intro) on pitch markings and three numbered "what you unlock" steps; the form panel on the right. Below lg the art is dropped and the panel is the whole screen, so the form starts above the fold on a phone. The old hotlinked wallpaper images are gone.
- **The submit is the screen's one volt key** (`GameButton`, full width). The panel is the screen's `HudPanel feature`.
- **Errors are HUD-styled and accessible.** Fields set `aria-invalid` + `aria-describedby`; a form-level error (wrong password, server down) is a `role="alert"` strip with a danger rail. `noValidate` so the browser's bubbles don't preempt ours. Validation runs `onTouched` (was `onChange`), so typing an email doesn't show "invalid" after the first letter.
- **A password strength meter, as a hint only.** Four-cell `Meter` under the sign-up password (`passwordStrength()`: under 8 chars is Weak; length ≥ 12 and three character kinds each add a step). It never blocks submit; the server's rule is still just ≥ 8 characters.
- **Validation rules unchanged.** The name still needs 3+ characters on the client (the server accepts 1+); loosening it is not a UI change.

### 045 — Squad builder v2 (2026-12-07)
- **Panels beside the pitch on lg+, HUD above and setup below it on phones.** DESIGN.md puts the squad HUD above the pitch on mobile. Putting the setup panel there too pushed the pitch about 840px down a phone screen, so setup (formation, card theme, captain) goes under the pitch below lg. Switching formation keeps every pick (`remapPicks`), so choosing it after filling slots costs nothing. One grid holds all three, so the DOM order (HUD, pitch, setup) is also the reading order. The side column isn't sticky: at 1440×900 it is about as tall as the pitch.
- **Line ratings are averages of the filled slots, the keeper with the defence** (`lineRatings`, by the slot's line, not the player's own position). An empty line shows "--" instead of 0, so a half-built squad doesn't read as weak.
- **Shared pitch pieces changed for every screen.** `Pitch` (chamfered HUD frame), `EmptySlot` (HUD socket) and `FormationPicker` (rail with a snapping cell) are also used by draft mode and the squad viewer, so those screens get the new look now. Sizes are unchanged. The pitch's depth is a static blurred layer, not a `drop-shadow` filter, because a filter on the pitch would repaint on every card animation.
- **Rim colours change by fading layers.** The empty slot stacks a resting rim, a brand rim (hover/focus) and a volt rim (drag over) and fades their opacity, so no colour animates (DESIGN.md motion rules).
- **The captain gets a marker in the builder:** a volt "C" chip on the left edge of their card (named "Captain"), besides the Halftone design. The viewer keeps its aria-label only until Collection + viewer v2.
- **`FormAlert` moved to `components/feedback`**, because the builder now shows its save error the same way the auth screen does.

### 046 — Draft mode v2 (2026-12-07)
- **Draft mode reuses the builder's layout and its `SquadHud`.** The drafting screen is the same grid (pitch left, 320px side column), and `features/drafts` imports `SquadHud` and `lineRatings` from `features/draft` instead of keeping its own stat chips. One HUD for both modes, so they read as one game. The captain step uses the same grid with a gold-railed Captain panel.
- **The pack is a full screen, not a dimmed overlay.** It sits on `bg-stage` (opaque), so the pitch doesn't show through, and the actions moved to a bottom bar with the selected player, so a phone user sees what they're about to pick next to the confirm key.
- **Reveal glows use the rank scale:** gold for 86+, elite for 90+ (was brand blue and volt). Rarity is what the rank colours are for (DESIGN.md), and volt stays the action colour. The Packs panel shows the legend.
- **A three-step tracker in the header** (Captain, Packs n/10, Save) from `draftStep()` and `packProgress()` (pure, tested). "Packs" counts picked slots, not the captain's, and not a pack still open.
- **Fixed: face-down cards were invisible during the reveal.** The flip's `fromTo({ rotationY: -90 })` rendered its start value when the timeline was built (GSAP's default), so every unflipped card sat edge-on until its turn. Now `immediateRender: false`. This bug predates v2.

### 047 — Collection + Squad viewer v2 (2026-12-07)
- **A squad's rarity comes from its OVR** (`squadRank`): legend 87+, elite 83+, gold 75+, silver 65+, else bronze. Squad averages run lower than single cards, so the cut-offs sit below the pack reveal's 86 / 90. The rank sets the tile's badge, rail and glows, which is what the rank colours are for (DESIGN.md).
- **Tiles show the squad's own cards**, the captain first and then the highest rated, in the squad's card theme. Cards are static (`interactive` and `ambient` off), so a full grid stays within the animation budget.
- **Collection uses live chemistry** (`squadChemistry`), for both the readout and the Chemistry sort, so old squads saved with a stored 0 match the viewer.
- **Delete asks first** (inline Keep / Delete, Keep focused). It used to delete on one click.
- **The viewer reuses the builder's grid and `SquadHud`**, so all three squad screens read as one. Share moved from the header into an owner-only panel: a Private | Public rail, the link in a read-only field (select it by hand if the clipboard fails), Copy, and `navigator.share` where it exists. Visitors get a "Your turn" panel with Start a draft instead.
- **`CaptainChip` moved to `components/pitch`**, now that draft mode and the viewer both use it. The viewer's captain gets the chip (DECISIONS 045).
- **Grid columns are `minmax(0, 1fr)`** (`grid-cols-1`, `min-w-0` on tiles). With a plain `1fr` a long squad name (nowrap, truncated) widened the single phone column past the screen.

### 048 — About v2 (2026-12-07)
- **The About copy is rewritten, not restyled.** v1 claimed "0 backend dependencies" and localStorage persistence, both false now. Content lives in `features/marketing/about.ts`; formation and card-style counts are read from `FORMATIONS` and `CARD_VARIANTS` (tested), players stay "1,000+" (the seed default is 1200 but the DB can differ).
- **The roadmap is static data.** Move `status: "current"` in `ROADMAP` when a phase ships; a test checks there is exactly one current phase with done before it and next after.
- **The volt key reuses `heroAction`** from the menu hub: Start drafting → `/register` signed out, Play draft → `/draft/play` signed in.
- **Social links drop tracking parameters**, and GitHub points at the profile (the repo has its own key).

### 049 — Motion + feel pass (2026-12-07)
- **Sound is a module-level synth plus a Redux flag.** `engine.ts` holds the AudioContext and an `enabled` switch so GSAP callbacks and listeners can call `playCue()` without hooks; `soundSlice` is the UI state, `UiSounds` keeps the engine and localStorage in step. The toggle sets the engine directly too, so its confirm plays inside the click (browsers only start audio in a gesture).
- **Ambient cues are delegated, not per component.** One click/pointerover/focusin listener on `document` reads `data-slot="game-button"`, `data-sound` and `data-tick`, so primitives only gain attributes. Tick is mouse hover or keyboard focus only (on touch a tap would tick and press at once) and fires once per tile entered.
- **Rank up lives on `SquadHud`**, the only place a squad's rank changes live (builder and draft mode). It uses the collection's `squadRank` cut-offs. Going from no rank to a first rank is not a rank up, or the first pick would always fanfare. Previous rank is tracked with React's adjust-state-during-render pattern, so the re-key and bloom happen in the same render.
- **`CountUp` writes text through a ref** (Motion `animate` + `onUpdate`) and React renders only the first value, so counting isn't a render per frame and React never fights the text node.
- **Fonts load from `index.html`**, with preconnect, instead of a CSS `@import` inside the bundle (found by Lighthouse: the import chained behind the app CSS). Same URL, so no visual change. Also a real `<title>`, meta description and `robots.txt`.
- **Lighthouse ≥ 90 performance is left to Phase 4.** Local mobile runs (preview build, simulated slow 4G): home 75, login about 84 (from 62 / 81); accessibility 100, SEO 100, best practices 96 (only the missing API in preview). The rest is first-load JS (138KB main chunk), which needs route-level splitting work.

### 050 — Likes, comments and the community feed (2026-12-08)
- **The item includes a feed** (`GET /squads/public`, `/community`), agreed with the user: without it likes and comments are only reachable through share links. The Home Community tile is unlocked and Community joins the HUD bar and the bottom tabs (five tabs, Draft still in the middle).
- **Server code lives in `modules/community/`**, mounted on `/squads` before the squads router so `/squads/public` isn't read as an id. It reuses `findVisible` from the squads service, so likes and comments follow the squad's visibility (someone else's private squad is 404 everywhere). Its `:id` params are validated with Zod (400 VALIDATION_ERROR), like drafts; the older squad routes still map a bad id to 400 INVALID_ID.
- **Counts are denormalised** (`Squad.likesCount`, new `commentsCount`), changed with `$inc` only when a like or comment was really added or removed, and never below 0. A like is an upsert on the unique `{ squad, user }` index, so double clicks and races keep one like; a duplicate-key race is treated as already liked.
- **Owners can't like their own squad** (403 OWN_SQUAD), so the like count, and the leaderboard built on it next, counts other people. They see "n likes" instead of the key.
- **Comment delete: the author or the squad's owner** (user's choice), with an inline Keep / Delete confirm. 280 characters, plain text (rendered as text, `pre-wrap`), no editing.
- **Feed skips empty squads** (`slots.0` exists): a public squad with no players has nothing to show. Keyset cursors as in `/players`: `likes:id` (base64url) for both sorts, only the id is used for newest.
- **Likes and comments only show on public squads.** A private squad is the owner's alone; make it public (Share panel) to open the thread. The comment thread is not deleted when a squad goes private again, only hidden.
- **`likedByMe` is only on `GET /squads/:id`**; feed tiles show counts, not your like state. The like key updates the cached squad at once and rolls back on error; the server's count wins when it answers.
- **`requireAuth` / `optionalAuth` are generic functions now**, not `RequestHandler` constants, so they type-check next to `validate()` with a parsed query (Express inferred `ParsedQs` from them and rejected the typed query).
- **`SquadSortRail` became `components/ui/SortRail`** (options passed in), shared by the collection and the feed; `SquadTile` without `onDelete` is a community tile (maker, likes, comments; no visibility chip or Delete). `initials()` moved to `lib/initials.ts`.


### 051 — Leaderboard (2026-12-10)
- **Squads, not users, are ranked**, on the existing contract `GET /leaderboard?period&sort`. Defaults: this week, most liked.
- **"This week" means two things, chosen per sort**: for likes it is the likes a squad *received* in the last 7 days (an aggregation over `Like` grouped by squad, then joined to squads still public with players), so an old squad can still win a week; for OVR and chemistry, which don't change over time, it is squads *made* in the last 7 days. Rolling 7 days, not calendar weeks, so the board never empties on Monday.
- **Likes boards list liked squads only** (score > 0); OVR and chemistry boards list every public squad with players.
- **Competition ranks** (1, 2, 2, 4) on the score; the order inside a tie is still fixed (better OVR / chemistry, then newer) so rows never shuffle between loads.
- **Cache: TTL only, no invalidation.** Each period / sort / limit is stored in Redis for 60s (`lib/cache.ts`). A squad made private or deleted can stay on the board for up to a minute; its link then 404s like any stale share link. Without Redis (dev, tests) or while it is down, the board is worked out on every request: the cache never fails a request. `meta.generatedAt` tells the client how old the board is ("Updated n ago"), and the client's `staleTime` matches the TTL.
- **`/leaderboard` is its own page, reached from the Community header** (and links back to the feed), not a sixth tab: the bottom tab bar is full at five. Open signed out, like the feed.
- **Podium + rows**: the top three entries stand on a podium (gold, silver, bronze emblems by rank, so ties share a colour; 2nd–1st–3rd on wide screens), the rest are rows showing the two stats the board isn't ranked on plus the score.
- Indexes added: `Like { createdAt: -1, squad: 1 }`, `Squad { visibility, ovr, chemistry }` and `{ visibility, chemistry, ovr }`.

### 052 — Remix squad (2026-12-10)
- **Remix = edit in the builder, then save.** The builder only ever creates squads (no edit-in-builder flow), so Remix loads the squad into builder state and Save calls `POST /squads/:id/remix` with the edited copy, the same body as `POST /squads`. A server-side "copy as is" would have left the user with an uneditable clone.
- **The server checks the source on save**, not when the remix starts: it must still be visible (public, or the caller's own), so a squad made private mid-remix 404s. The builder then drops the link and the next Save creates a plain squad, keeping the user's players.
- **You may remix your own squad** (that's how you'd branch a saved XI), but it doesn't count in `remixesCount`, which counts other users' remixes only. Nothing decrements it (deleting a remix leaves the count), like a "times remixed" stat.
- **Remixes start private and `free`**, whatever the original's visibility and mode (a draft squad remixed in the builder isn't a draft any more). Name defaults to "X (remix)" when it fits in 40 characters.
- **Attribution only shows what the viewer may see**: `remixSource` (on `GET /squads/:id`) is null once the original is deleted or if it's someone else's private squad, while `remixedFrom` (the bare id) stays on the document.
- **Starting a remix replaces the builder state**; if it holds unsaved players from another build, a dialog asks first. Reset clears the remix link with the players.

### 053 — Budget mode (2026-12-10)
- **Its own route, `/draft/budget`**, reusing the builder screen (user's choice over a toggle in Free build), with a Home tile. The builder state comes from one slice factory instantiated twice (`state.draft`, `state.budget`), so a budget build and a free build never overwrite each other. `DraftPitch` now takes `onMove` / `onRemove` instead of dispatching Free build actions.
- **Three caps per squad, not a wallet**: Tight 650, Standard 900, Rich 1,200 (user's choice). The cap is stored on the squad (`budget`) and fixed at creation; `User.coins` is untouched until there is a way to earn coins. Against the seeded pool (prices 46–192), the cheapest 4-3-3 costs 506, so Tight is tight but always possible.
- **Prices unchanged**: `round(10 × 1.1^(rating − 60))` from the seed (user's choice; 017's "placeholder" stands until a reprice is needed).
- **The server owns cost**: `Squad.cost` (Σ `Player.price`) is computed in `checkSlots` on every save of every squad; budget squads over their cap get 400 `OVER_BUDGET` with `{ cost, budget }`, on create and on PATCH. Squads saved before this have `cost` 0 until their next save; the client shows cost only on budget squads.
- **The picker only lists what you can afford** via a new `maxPrice` filter on `/players`: the slot's allowance is what's left plus a refund for the player in it. Since price rises with rating, the first card is the best player you can buy. The slice also ignores an over-cap pick, and the tier rail only offers tiers the picks still fit.
- **Remixes stay free** (052): `POST /squads/:id/remix` rejects `budget`, and remixing a budget squad loads it into Free build.
- **Not done**: budget squads still compete on the same OVR / chemistry leaderboards (SECURITY_REVIEW M1 territory), and there's no per-tier board.
