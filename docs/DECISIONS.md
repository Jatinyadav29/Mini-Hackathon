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
