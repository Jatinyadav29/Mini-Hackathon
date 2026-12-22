# Architecture

## Monorepo layout (target)
```
client/
  src/
    main.tsx        # Vite entry: Redux Provider + BrowserRouter around <AppRoutes />
    app/            # store.ts (+ RootState/AppDispatch), hooks.ts (typed hooks), router/ (AppRoutes, ProtectedRoute, PublicRoute layout routes, SessionSplash, ShareLinkRedirect), queryClient.ts
    features/       # each: pages/, components/, <name>Slice.ts; relative imports inside, "@/..." across
      auth/         # pages/{Login,Register}, api/{authApi,session} (session query, init), hooks/{useSession,useLogin,useRegister,useLogout}
      draft/        # pages/Draft (mode free | budget), components/{DraftPitch (dnd context), PitchSlotCard, DraggableCard, DragCard, BudgetStart, BudgetPanel}, budget.ts (tiers, cost, slot allowance), pitchKeyboard.ts (arrow keys → nearest slot), pitchAnnouncements.ts, draftSlice (two builder slices from one factory: `draft` = Free build, `budget` = Budget build)
      players/      # api/playersApi (+ meta lists), hooks/{usePlayers (infinite query per filter set), useFilterOptions, useDebouncedValue, useLoadMoreOnView}, components/{PlayerPicker (sheet), PickerFilterBar, PickerResults, PickerCandidate, CardSkeleton, ToggleGroup, FilterSelect}, pickerFilters.ts (filter state → `/players` query)
      squads/       # pages/{Collection,SquadViewer (public route)}, components/{SquadTile,SquadSortRail,ViewerHeader,ViewSlotCard,SharePanel,RemixButton,ExportImageButton,SquadExportFrame}, exportImage.ts (file name, font embedding, download), collection.ts (rank, sort, featured players), remix.ts (squad → builder state), api/squadsApi (+ squadKeys), hooks/{useMySquads,useSquad,useCreateSquad,useUpdateSquad,useDeleteSquad,useRemixSquad}
      live/         # LiveDraft (/draft/live), TurnClock, useLiveRoom (Socket.IO snapshots in TanStack Query)
      marketing/    # pages/{Home,About}
      community/    # pages/Community (feed), components/{LikeButton,CommentsPanel,CommentItem}, community.ts (sorts, toggleLike, canDeleteComment, timeAgo), api/communityApi (+ communityKeys), hooks/{usePublicSquads,useLikeSquad,useComments,useCommentMutations,useLeaderboard}; pages/Leaderboard + components/{PodiumSpot,LeaderboardRow}, leaderboard.ts (periods, sorts, score labels, otherStats, placeRank)
      match/        # pages/{MatchSetup (/match), MatchReport (/match/:id)}, components/{SquadChoice(List), RecentMatches, Scoreboard, MatchTicker, TickerLineItem, KeyEvents, MatchStats, PlayerRatings, PlayerOfMatch, ShareMatchButton, ChallengeButton}, match.ts (commentary, ticker pacing, scorers, stat rows, ratings), api/matchApi (+ matchKeys), hooks/{useMatch,useMyMatches,usePlayMatch}
    components/
      layout/       # AppShell (navbar + <Outlet/> + optional footer), Navbar, Footer
      pitch/        # Pitch (night pitch markings, styles/pitch.css; slots placed by formation x/y, each a size container; renderSlot prop; optional chemistry → ChemistryLines + ChemistryBadge), EmptySlot
      NotFound.tsx  # shared 404
      cards/        # PlayerCard (+ CardFront/CardBack/CardArt), cardVariants.ts (CARD_VARIANTS registry, resolveVariant, CardSize), usePointerTilt + tilt.ts; variant CSS in styles/cards/
      ui/           # shadcn primitives
      motion/       # useFinePointer (hover + fine pointer); later more reduced-motion helpers. Presets: lib/motion.ts
    types/          # shared domain types (Player, PitchSlot, Squad, User)
    lib/            # formation.ts (FORMATIONS, FORMATION_SLOTS with x/y per slot, remapPicks), squad.ts (averageRating, squadPlayers, toSlots), player.ts (avatar URL, country code, flag), legacyStorage.ts, chemistry.ts (byte-identical copy of the server's, `calcChemistry` + `FORMATION_LINKS`; `squadChemistry()` in squad.ts adapts the picks), api/ (axios `api` + refresh interceptor, in-memory access token, `getApiError`)
    styles/         # index.css, tokens.css, cards/base.css (+ one <variant>.css per variant)
server/
  src/
    config/         # env (zod-validated), db (connect/disconnect), redis (connect/disconnect), logger
    modules/
      health/  auth/  users/  players/  squads/  coach/  drafts/  community/  leaderboard/  matches/
        *.routes.ts  *.controller.ts  *.service.ts  *.model.ts  *.schema.ts  *.constants.ts
    middleware/     # requestLogger, validate, notFound, errorHandler, requireAuth/optionalAuth, rateLimit
    lib/            # AppError, api.ts (response types, Zod issue formatting), cache.ts (`createCache(redis?).wrap(key, ttl, load)`, falls back to loading), db/ (toJSON options, Mongo error mapping)
    sockets/        # live.ts (authenticated /live namespace, seats, timers), room.ts (packs, turn order, snapshots)
    scripts/        # seed players
    routes.ts       # mounts each module's router under /api/v1
    app.ts          # createApp({ redis?, rateLimit? }): middleware + routes, no listen
    server.ts       # connect MongoDB + Redis, listen, graceful shutdown
  tests/            # Vitest + Supertest (*.test.ts)
docs/
docker-compose.yml  # local API, MongoDB and Redis with named volumes
.github/workflows/  (Phase 4)
```

## Data models (MongoDB)
```ts
// All have createdAt/updatedAt (RefreshToken: createdAt only). Serialised with `id`, no `_id`/`__v`.
User      { _id, name, email (unique, lowercase), passwordHash? (select: false), googleId? (unique if set), avatar, emailVerified, coins }
Player    { _id, slug (unique), name, nation, nationCode, league, club, positions: Position[] /* GK..ST, primary first */,
            rating, stats: { pac, sho, pas, dri, def, phy }, price, imageUrl,
            cardVariant? /* seed card rules: marble Icon, frost Future Star */, tags: string[] /* + 'in-form' added per response, weekly */ }
Squad     { _id, owner, name, formation, slots: { slotId, player }[], ovr, chemistry, cost /* Σ price */, budget? /* 650|900|1200, budget mode */, mode: 'free'|'draft'|'budget',
            visibility: 'private'|'public', cardTheme: 'auto'|CardVariant (not halftone), captainSlot? /* filled slot, renders halftone */,
            likesCount, commentsCount, remixedFrom?, remixesCount /* others' remixes */, quotaSlot?, draftId? /* both internal, see 059 */, createdAt, updatedAt }
Draft     { _id, owner, formation, picks: { slotId, candidates: ObjectId[], chosen? }[], status, seed, squad?, expiresAt }
Match     { _id, owner /* who played, = home's owner */, seed, visibility /* public iff both squads public at kick-off */,
            home, away: { squad, owner, name, formation, cardTheme, captainSlot?, ovr, chemistry,
                          lineup: { slotId, position, player, rating /* 3..10 */ }[], stats: { goals, possession, shots, onTarget, xg, saves, yellows } },
            events: { minute, side, type: 'goal'|'save'|'miss'|'yellow', player, assist?, keeper?, chance?, xg? }[],
            playerOfMatch: { side, player }, createdAt }   // index { owner, _id desc }
Like      { user, squad, createdAt }    // unique { squad, user }
Comment   { user, squad, body (≤ 280, trimmed), createdAt, updatedAt }   // index { squad, _id desc }
RefreshToken { user, tokenHash (unique), family, expiresAt (TTL), revokedAt? }
EmailToken   { user, purpose: verify-email|reset-password, tokenHash (unique), expiresAt (TTL) }  single use (DECISIONS 056)
```
Models: `server/src/modules/{users,players,squads,auth,drafts,community,matches}/*.model.ts`.
Indexes: `Player{rating,_id}`, `Player{positions,rating,_id}`, `Player{nation,rating,_id}`, `Player{league,rating,_id}` (all rating/_id descending, to match the `/players` sort); `Player.searchName` (derived, hidden) backs `q`; `Squad{visibility,likesCount,_id}` and `Squad{visibility,_id}` (the feed, both descending), `Squad{owner,createdAt}`.

## API (v1, prefix `/api/v1`)
```
POST   /auth/register | /auth/login | /auth/refresh | /auth/logout
       Rate limited per IP (429 RATE_LIMITED, details.retryAfter in seconds, Retry-After header):
       register 5/hour, login 10 failed/15 min, refresh 30/15 min (DECISIONS 019).
GET    /auth/me
GET    /auth/providers → { data: { google: boolean } }   (Google on only with an OAuth client in the env)
GET    /auth/google?next=/path → 302 to Google (state + PKCE in an httpOnly `oauth_state` cookie)   (20/15 min)
GET    /auth/google/callback → 303 to CLIENT_ORIGIN + next, refresh cookie set (the app restores the
       session on load), or 303 to /login?oauth_error=unavailable|cancelled|email_unverified|account_conflict|failed
       (20/15 min). Finds by googleId, else links by Google-verified email, else creates (DECISIONS 057).
POST   /auth/verify-email { token } → 204 | 400 EMAIL_TOKEN_INVALID          (20/15 min per IP)
POST   /auth/resend-verification (auth) → 204 | 409 EMAIL_ALREADY_VERIFIED | 503 MAIL_UNAVAILABLE  (5/h)
POST   /auth/forgot-password { email } → 202 always, mail sent after the response   (5/h)
POST   /auth/reset-password { token, password } → { data: { user, accessToken } } + cookie; other sessions revoked  (10/15 min)
       Register also emails a verify link. Links: CLIENT_ORIGIN/verify-email|reset-password?token= (DECISIONS 056).

GET    /players?position=&nation=&league=&minRating=&maxRating=&maxPrice=&q=&cursor=&limit=
       → { data: Player[], meta: { nextCursor: string|null, limit } }  rating desc; position = CB or DEF; limit ≤ 100 (default 24)
GET    /players/:id
GET    /meta/nations   → { data: { name, code, count }[] }  A–Z, Cache-Control 10 min
GET    /meta/leagues   → { data: { name, count }[] }        A–Z, Cache-Control 10 min
GET    /meta/formations   (planned; formations are constants on both sides for now)

GET    /squads/me           (auth) own squads, newest first, all of them (max 100 per user)
POST   /squads              (auth) { name, formation, slots?: { slotId, player }[], visibility?, budget?: 650|900|1200 } → 201
       With `budget` the squad is mode `budget`: its players' prices (`cost`, stored on every squad) must not exceed it,
       else 400 OVER_BUDGET with details { cost, budget }. PATCH re-checks the cap; the cap itself can't change.
PATCH  /squads/:id          (owner) any of name/formation/slots/visibility
DELETE /squads/:id          (owner) → 204
GET    /squads/:id          public: anyone, signed out too; private: owner only (others 404)
       Squads come back with slots[].player populated and owner as { id, name, avatar }.
       This one also has likedByMe (false signed out and for the owner) and remixSource:
       { id, name, owner: { id, name } } of the squad it was remixed from, null if none or no longer visible.
       Slot ids per formation: FORMATION_SLOTS in squads/squad.constants.ts (gk, lb, lcb, …, st).
GET    /squads/public?sort=new|likes&cursor=&limit=   public squads with ≥ 1 player, populated like above
       → { data: Squad[], meta: { nextCursor, limit, sort } }  newest first, or likes desc then newest; limit ≤ 24 (default 12)
POST   /squads/:id/like     DELETE /squads/:id/like      (auth) → { data: { liked, likesCount } }, idempotent;
       liking your own squad is 403 OWN_SQUAD; 60/min per IP (shared)
GET    /squads/:id/comments?cursor=&limit=   newest first → { data: Comment[], meta: { nextCursor, limit } }; limit ≤ 50 (default 20)
POST   /squads/:id/comments (auth) { body } → 201, user as { id, name, avatar }; 20 / 10 min per IP
DELETE /squads/:id/comments/:commentId  (author or squad owner, else 403) → 204
       Likes and comments follow the squad's visibility (someone else's private squad is 404); deleting a squad deletes them.
POST   /squads/:id/remix  (auth) same body as POST /squads minus `budget` → 201: the caller's (edited) copy, private, mode free,
       remixedFrom = :id. The source must be visible (others' private → 404); remixing someone else's bumps its remixesCount.
GET    /leaderboard?period=week|all&sort=likes|ovr|chemistry&limit=   (open) defaults week + likes, limit ≤ 50 (default 20)
       → { data: [{ rank, score, squad }], meta: { period, sort, limit, generatedAt } }; public squads with players only.
       week + likes = likes received in the last 7 days (from Like); week + ovr/chemistry = squads made in the last 7 days.
       Likes boards list liked squads only. Equal scores share a rank (1, 2, 2, 4). Cached in Redis 60s per period/sort/limit.

POST   /matches             (auth, 30 / 10 min) { home: own squad id, away: visible squad id | "random" } → 201 full match
       Both need 11 players (400 SQUAD_INCOMPLETE { side }); home must be yours (403 / 404), away ≠ home (400).
       random = someone else's public full squad within ±4 OVR, else any (404 NO_OPPONENT). Seeded `simulateMatch`, stored as a snapshot.
GET    /matches/me          (auth) the caller's last 20, newest first, without lineups or events
GET    /matches/:id         (open) public matches for anyone; private ones only for whoever played them (else 404)

POST   /coach/build         (auth) { formation, prompt, budget? } → { players, cost, cap, priorities, tactic }
POST   /coach/analyze       (auth) { formation, slots } → { strength, weakness, adjustment }

POST   /drafts              (start; server picks candidates)
POST   /drafts/:id/pick     { slotId, playerId }  (must be one of the candidates)
POST   /drafts/:id/finish   → creates Squad
```
Response shape: `{ data, meta? }` on success, `{ error: { code, message, details? } }` on failure (codes and mapping in DECISIONS 013).

`GET /health` → `{ data: { status: "ok", uptime, env } }`.

Share links (module `share/`), at the API's root, not under `/api/v1`. The app's origin forwards them (Vite proxy in dev, a Vercel rewrite in production):
```
GET /s/:id          squad share page: OG + Twitter tags, meta refresh to CLIENT_ORIGIN/squad/:id (404 plain page if not public)
GET /m/:id          match share page, same for /match/:id
GET /og/s/:id.png   1200×630 PNG (satori → resvg), public squads only; Redis 24h keyed by id + updatedAt; 60/min per IP
GET /og/m/:id.png   same for public matches
```

## Key flows
- **Auth**: access token in memory (client), sent as `Authorization: Bearer`. The refresh token is an opaque httpOnly cookie on `/api/v1/auth`. Register/login/refresh return `{ data: { user, accessToken } }`, so on page load the client calls `/auth/refresh` once to restore the session. The axios interceptor retries once after `/auth/refresh` on a 401 and must share one in-flight refresh across requests. Refresh tokens rotate, and reuse of a revoked token revokes the whole family (DECISIONS 015).
- **Draft mode**: server generates candidates using a seeded RNG weighted by rating, so the client can't reroll. Picks are validated server-side.
- **Chemistry**: a pure function (`calcChemistry(formation, slots)`) in `server/src/modules/squads/chemistry.ts`, copied byte-for-byte to `client/src/lib/chemistry.ts` (a client test checks). Unit-tested on the server, used by both client (live preview, lines, badges) and server (stored on save). Rules: DECISIONS 033.
- **Caching**: Redis caches the leaderboard (`leaderboard:v1:{period}:{sort}:{limit}`, TTL 60s, via `lib/cache.ts`). `/players` query pages could use the same helper later.
