# Security review: 2026-12-10

Scope: all of `server/src` (auth, middleware, squads, community, leaderboard, drafts, players, meta), the client's auth/token handling and XSS sinks, deploy config (`client/vercel.json`), `npm audit` for both apps, and a scan of git history for secrets. Branch: `rebuild/remix` (d506c86). Section 3 is a strict code-quality pass on the remix commit.

**Verdict:** no critical or high-severity holes in the API. Auth, input validation and access control are solid. The real risks are **game-integrity abuse** (leaderboards and counters can be gamed), **missing rate limits on most write routes**, and **missing security headers on the client**.

---

## 1. Findings

| # | Severity | Area | Finding |
|---|---|---|---|
| M1 | Medium | Integrity | Draft squads can be edited freely after finishing, and free builds compete on the OVR/chemistry boards |
| M2 | Medium | Integrity | Likes and remix counts can be inflated (fake accounts; remix → delete loop) |
| M3 | Medium | Abuse / DoS | No rate limit on squad create/update/delete/remix, drafts, or comment delete |
| M4 | Medium | Client | No security headers on the Vercel app (no CSP, no frame-ancestors, so clickjacking is possible) |
| M5 | Low–Med | Deps | `vite` 8.0.0–8.1.5: 6 high advisories (affect the dev server only) |
| L1 | Low | Integrity | The squad cap (100) can be exceeded by concurrent requests (count then create) |
| L2 | Low | Deploy | `vercel.json` has no `/api` rewrite, though DECISIONS 015/121 rely on one to keep the `lax` cookie first-party |
| L3 | Low | Privacy | Leaderboard cache serves a squad for up to 60s after it goes private or is deleted |
| L4 | Low | Privacy | Comment authors can't delete their own comments once the squad goes private |
| L5 | Low | Info | `POST /auth/register` reveals whether an email has an account (409 `EMAIL_TAKEN`) |
| L6 | Info | Info | `/health` exposes `NODE_ENV` and uptime |
| L7 | Info | Auth | Access tokens stay valid up to 15 min after logout or reuse detection (expected with stateless JWTs) |

### M1: Draft squads are mutable; free builds top the boards
- `PATCH /squads/:id` (`squads.service.ts:181` `updateSquad`) accepts `slots` and `formation` for **any** mode. A user finishes a draft (mode `draft`), then PATCHes in eleven 90+ players. The squad still says `mode: "draft"`, which defeats the server-drawn packs (DECISIONS 034).
- `POST /squads` lets anyone pick any player, so the **OVR and chemistry leaderboards** (`leaderboard.service.ts` `squadPipeline`) are trivially topped by free builds of the best eleven players. The top of those boards will fill with identical squads.
- **Fix:** in `updateSquad`, refuse `slots`/`formation` when `squad.mode !== "free"` (allow only name, visibility, cardTheme and captain). Either limit the OVR/chemistry boards to `mode: "draft"`, or add a mode filter to the leaderboard query.

### M2: Counter inflation
- **Likes:** registration needs no email verification and allows 5 accounts per IP per hour. With IP rotation, one person can farm likes and own the weekly likes board.
- **Remixes:** `remixSquad` (`squads.service.ts:133`) bumps `remixesCount` on every remix. Remix, delete the copy, then remix again inflates any squad's count without limit, because no rate limit applies.
- **Fix:** count one remix per (user, source) pair (unique index, like `Like`), or decrement when the remix is deleted. Add a per-user rate limit (M3). Longer term: email verification before a user can like or comment, or weight likes by account age.

### M3: Unthrottled write routes
Only `auth/*`, likes and comment creation are rate-limited. These have no limit:
- `POST /squads`, `POST /squads/:id/remix`, `PATCH /squads/:id`, `DELETE /squads/:id`. Each create or update runs a player lookup and a populate.
- `POST /drafts` (unlimited new drafts, each stored for 24h), `/drafts/:id/open` (up to 4 player-pool queries per call), `/pick`, `/finish`.
- `DELETE /squads/:id/comments/:commentId`.
- `GET /leaderboard` and `GET /squads/public` (cached or cheap, but open to scraping).

**Fix:** add a `writes` rule (for example 60/min) to the existing `Limiter` for the squads and drafts routers. Key it on `req.auth.userId` when signed in, so a shared NAT isn't punished and one account can't spread its requests across IPs.

### M4: Client security headers
`client/vercel.json` only rewrites to `index.html`. No `Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` or `Permissions-Policy`. Any site can frame the app and trick a signed-in user into clicking "Delete" or "Public" (clickjacking). There are no XSS sinks today (no `dangerouslySetInnerHTML`, and the access token is kept in memory only), but a CSP is the safety net if one appears.

**Fix:** add a `headers` block in `vercel.json` with `frame-ancestors 'none'`, a CSP allowing `self`, the font host, Cloudinary/TheSportsDB images and the API origin, `Referrer-Policy: strict-origin-when-cross-origin`, and `X-Content-Type-Options: nosniff`.

### M5: Vulnerable `vite`
`npm audit --omit=dev` in `client/` reports 6 high advisories in `vite` 8.1.5 (cross-origin script execution through custom middleware, `fs.allow` bypass, `launch-editor` command injection). They affect the **dev server** only, not the built bundle. `vite` counts as a prod dependency because `@tailwindcss/vite` is listed in `dependencies`. **Fix:** `npm audit fix`, and move `@tailwindcss/vite` to `devDependencies`. The server reports 0 vulnerabilities.

### L1: Squad cap race
`createSquad` runs `countDocuments` and then `create`. Parallel POSTs can all pass the check. The cap stops runaway storage, so this matters only alongside M3. Fix: rate limiting (M3) covers it in practice. To be strict, keep a `squadsCount` on the user and increment it with a `$lt` guard.

### L2: Cookie and site setup before deploying
DECISIONS 121 assumes the client calls `/api/v1` on its own origin through a Vercel rewrite, but `vercel.json` has no such rewrite. If the deploy falls back to `REFRESH_COOKIE_SAMESITE=none` across `*.vercel.app` and `*.onrender.com`, any site can send logout requests that carry the cookie (forced logout; CORS still blocks reading tokens). Fix: add the `/api/:path*` → API rewrite and keep `lax`.

### L3: Stale leaderboard cache
A board is cached for 60s (DECISIONS 051). A squad switched to private, or deleted, stays visible on the board with its full lineup and owner name until the TTL runs out. Accepted by design, but a user who hides a squad would reasonably expect it to disappear at once. Fix if wanted: bump a `leaderboard:version` key on visibility change or delete, and include it in the cache key.

### L4: Comments locked behind visibility
`deleteComment` goes through `findVisible`, so once the owner makes a squad private, other users get a 404 and can't remove their own comments. Fix: let the author delete their own comment by `{ _id, user }` without the visibility check.

### L5–L7
- L5: the usual trade-off. It's rate-limited (5/h/IP), and login doesn't leak, thanks to the dummy hash and equal timing. Acceptable.
- L6: drop `env` from `/health` in production, or leave it. Harmless.
- L7: accepted with 15-min tokens. Reuse detection already revokes the refresh family.

---

## 2. What is already done well
- **Auth:** HS256 pinned with `algorithms` and an issuer check; 15-min access token kept in memory only; refresh token httpOnly, path-scoped to `/api/v1/auth`, stored as a SHA-256 hash, rotated atomically, with family reuse detection. bcrypt cost 12 with a 72-byte guard, plus a dummy hash so failed logins take the same time.
- **Input:** every body uses Zod `strictObject` (no mass assignment of `ovr`, `mode`, `owner` or counts). Query and params are validated, Express 5's simple query parser yields no nested objects, so no NoSQL operator injection. Search input is folded to `[a-z0-9 ]` and escaped (no ReDoS).
- **Access control:** `findVisible` / `findOwned` are used everywhere. Someone else's private squad is a 404 (ids can't be probed). Populates select only `name avatar` (emails never leak). `toJSON` strips `passwordHash`, `googleId` and the draft `seed`.
- **Game server:** packs are drawn server-side with a `crypto.randomInt` seed, stored once drawn, and the seed is never sent. Picks are checked against stored candidates, and finishing a draft is atomic (`findOneAndUpdate` on status). OVR and chemistry are computed server-side.
- **Platform:** helmet, single-origin CORS with credentials, 100 kB JSON limit, `trust proxy` as a hop count (forged XFF ignored), Redis-backed limiters, no stack traces in production, request ids validated before echoing. No secrets in git history; `.env` files are gitignored and only the examples are tracked.

---

## 3. Code-quality pass on the remix commit (d506c86)

1. **The remix endpoint creates a second save path on both sides.** `POST /squads/:id/remix` has the same body as `POST /squads`, so the client needs `useRemixSquad` next to `useCreateSquad`, a `save = remixOf ? remixSquad : createSquad` alias, *and* two separate `mutate` branches in `Draft.tsx:handleSaveSquad`. A simpler model: `POST /squads` takes an optional `remixedFrom` id, and the service validates it with `findVisible`. Then the client has one mutation and one call site, `useRemixSquad` disappears, and the alias with its branch goes too. This reverses part of the remix design, so it needs a DECISIONS entry and your sign-off before changing.
2. **Positional optional parameters on `createSquad`.** `createSquad(userId, body, mode = "free", remixedFrom?)` now carries two optional positional parameters that only the draft and remix paths pass. Use one options object, `createSquad(userId, body, { mode, remixedFrom })`, before a third one gets added.
3. **Two sources of truth for "source gone".** `Draft.tsx` keeps local `sourceGone` state *and* dispatches `dropRemix()`, then derives the message with a nested ternary. Put the reason in the slice (e.g. `remixOf: RemixOrigin | { gone: true } | null`), or derive the message from the last save error, so there is one flag instead of two that must stay in step.
4. **Non-atomic counter, and it allows abuse.** `remixSquad` creates the copy and then runs `$inc` as a separate write, with no dedupe (see M2). If remixes become unique per (user, source), the count can be a `countDocuments` or an upsert result instead of a hand-maintained counter.
5. **`remixSource` runs two sequential queries** (source, then owner). Use `findById(...).populate("owner", "name")` instead: one call, and it reuses the populate convention the module already has.
6. **`squads.service.ts` keeps reaching into other modules** (`CommentModel`, `LikeModel`, `UserModel`). The delete cascade belongs in the community module (for example a `onSquadDeleted(id)` helper there). Otherwise every new community feature edits squads.

File sizes are fine: the largest server file is 244 lines and `Draft.tsx` is 211.

---

## 4. Suggested order
1. M1 (lock draft squads; filter boards by mode): a small change with a large effect on integrity.
2. M3 + M2 (per-user write limiter; dedupe remixes).
3. M4 + L2 (`vercel.json` headers and `/api` rewrite): do it with the Phase 4 deploy item.
4. M5 (`npm audit fix`, move `@tailwindcss/vite` to devDependencies).
5. Quality items 1–3 from section 3, when remix is next touched.
