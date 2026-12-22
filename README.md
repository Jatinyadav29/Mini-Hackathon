# ⚽ Squad Draft Studio

A football squad builder inspired by EA FC Ultimate Team. Open packs, draft real players into a formation, chase rating and chemistry, save and share squads, like and remix other people's XIs, and play squads against each other in a simulated match.

It started as a client-only hackathon project (Sheryians Cohort 3.0) and is being rebuilt as a production-grade full-stack app: a React + TypeScript client, an Express 5 + TypeScript API, MongoDB and Redis.

- **v1 (original hackathon build, live):** https://mini-hackathon-peach.vercel.app/ ([docs](client/README.legacy.md))
- **Progress:** [`docs/PROGRESS.md`](docs/PROGRESS.md) · **Roadmap:** [`docs/TODO.md`](docs/TODO.md)

> Not affiliated with EA Sports. Card designs are original; there are no EA logos or art.

---

## Contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Repository layout](#repository-layout)
4. [Getting started](#getting-started)
5. [Environment variables](#environment-variables)
6. [Seeding players](#seeding-players)
7. [How it works](#how-it-works): auth, draft, chemistry, budget, cards, community, leaderboard, matches, sharing
8. [API reference](#api-reference)
9. [Client routes](#client-routes)
10. [Testing and quality](#testing-and-quality)
11. [Deployment](#deployment)
12. [Roadmap](#roadmap)
13. [Docs index](#docs-index)

---

## Features

| Area | What you get |
|---|---|
| **Accounts** | Email + password sign-up, Google sign-in, email verification, password reset, sessions that survive a reload (rotating refresh tokens) |
| **Player database** | About 1,200 real players seeded from the EA FC 24 dataset, with cutout images, six face stats, positions, nation, league, club and a coin price |
| **Player picker** | Search by name, filter by position, nation, league, rating range and max price, with infinite scroll and skeleton loading |
| **AI coach** | Preview an XI for a playing style and coin limit, or get tactical feedback on your current XI in Free or Budget build |
| **Free build** | Pick any player for any slot in 5 formations, drag and drop to swap, live OVR and chemistry |
| **Live snake draft** | Invite 2–4 managers, take timed turns and save your XI to My Squads |
| **Draft mode** | Open a 5-card captain pack, pick a formation, then open a 5-card pack per slot. Packs are drawn server-side, so they can't be rerolled. 90+ pulls get a "walkout" animation |
| **Budget mode** | Build under a coin cap (650 / 900 / 1,200). The server rejects any squad that goes over |
| **Chemistry** | 0–3 per player from nation, league and club links to neighbours and playing in position; 33 max. Animated chemistry lines on the pitch |
| **Player cards** | 10 original animated card designs (rating tiers, Icons, Future Stars, weekly In-Form, nation theme, captain), pointer tilt and glare |
| **Collection** | All your saved squads as collectible tiles, sortable, editable, deletable |
| **Community** | Public squads feed (newest or most liked), likes, comments, remix someone's squad into your own copy |
| **Leaderboard** | Top squads this week or all time, by likes, OVR or chemistry (Redis-cached) |
| **Match simulator** | Play your squad against a chosen or random opponent. Seeded, reproducible: score, stats, xG, a minute-by-minute ticker, player ratings and player of the match |
| **Sharing** | Share links with Open Graph preview images (generated server-side), and export a squad as a PNG |
| **Polish** | GSAP and Motion animations, optional UI sounds (muted by default), full `prefers-reduced-motion` support, keyboard-accessible pitch, mobile bottom tab bar |

---

## Tech stack

**Client (`client/`)**: React 19, Vite, TypeScript, Tailwind CSS v4, shadcn/ui (Radix), React Router v7, TanStack Query v5 (server state), Redux Toolkit (draft/UI state), react-hook-form + Zod, axios, Motion, GSAP, dnd-kit, Recharts, html-to-image, canvas-confetti, lucide-react. Tests: Vitest + Testing Library.

**Server (`server/`)**: Node.js (see [prerequisites](#prerequisites)), Express 5, TypeScript (ESM), MongoDB + Mongoose, Redis (ioredis), Zod, JWT (`jsonwebtoken`) + bcrypt, Passport (Google OAuth 2.0 with PKCE), Nodemailer, Cloudinary (seed images), satori + resvg (share images), helmet, cors, express-rate-limit, pino. Tests: Vitest + Supertest + mongodb-memory-server.

Full list with versions and reasons: [`docs/STACK.md`](docs/STACK.md).

---

## Repository layout

```
client/                 React + Vite frontend (deployed on Vercel, root dir = client)
  src/
    app/                store, typed hooks, router (protected/public routes), query client
    features/           one folder per feature: pages/, components/, api/, hooks/, slices
      auth/  draft/  drafts/  players/  squads/  community/  match/  marketing/  sound/  dev/
    components/         layout (shell, navbar, footer), pitch, cards (PlayerCard + variants), ui (shadcn)
    lib/                formations, chemistry (shared with the server), api client, helpers
    styles/             tokens, card variant CSS
server/                 Express 5 + TypeScript API
  src/
    config/             env (Zod-validated), MongoDB, Redis, logger
    modules/            auth, users, players, meta, squads, drafts, community, leaderboard, matches, share, health
                        each: *.routes.ts, *.controller.ts, *.service.ts, *.model.ts, *.schema.ts, *.constants.ts
    middleware/         validate, requireAuth/optionalAuth, rateLimit, errorHandler, notFound, requestLogger
    lib/                AppError, response types, cache, mailer, DB helpers
    scripts/seed/       player import
  tests/                Vitest + Supertest
docs/                   plan, architecture, design, decisions, progress
```

Details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Getting started

### Prerequisites
- Node.js **22.x (22.13.0 or newer), 24.x, or 26+** and npm for both apps. These versions support the pinned lint and test tools.
- **MongoDB 6.0+** (local `mongod` or a MongoDB Atlas URI). The active draft index uses `$in` in a partial filter.
- **Redis** (optional in development: without it rate-limit counters live in memory and the leaderboard isn't cached)

### 1. API

#### Docker Compose

Start Docker with Compose enabled. From the repository root, create `server/.env` from `server/.env.example` if missing. Set `JWT_ACCESS_SECRET` to at least 32 characters (`openssl rand -base64 48` generates one).

```bash
docker compose up --build -d --wait
curl http://127.0.0.1:4000/api/v1/health
docker compose logs -f api
```

Compose runs the development API on localhost port 4000. It overrides `NODE_ENV`, `PORT`, `MONGO_URI` and `REDIS_URL` from the env file. MongoDB and Redis are private to the Compose network and use named volumes. The database starts empty. Your existing host or Atlas data stays separate.

After preparing the CSV and Cloudinary credentials under [Seeding players](#seeding-players), run the importer from the repository root. The mount keeps the CSV and upload cache on your machine.

```bash
docker compose run --rm -v "$PWD/server/data:/app/data" api npm run seed -- --dry-run
docker compose run --rm -v "$PWD/server/data:/app/data" api npm run seed
```

Run the client separately using step 2. Repeat the Compose startup command after API changes to rebuild. Use `docker compose down` to stop the stack and keep the data. Adding `-v` deletes the volumes.

#### Local Node.js

```bash
cd server
cp .env.example .env          # set JWT_ACCESS_SECRET (≥ 32 chars): openssl rand -base64 48
npm install
npm run seed                  # first time only, see "Seeding players"
npm run dev                   # http://localhost:4000/api/v1/health
```

### 2. Client
```bash
cd client
cp .env.example .env.local    # VITE_API_URL=http://localhost:4000/api/v1
npm install
npm run dev                   # http://localhost:5173
```

Open http://localhost:5173, create an account and start drafting. In development, emails (verify and reset links) are printed to the API log instead of being sent.

### Scripts

| Where | Command | What it does |
|---|---|---|
| server | `npm run dev` | Watch mode with `tsx` |
| server | `npm run build` / `npm start` | Compile to `dist/` / run `dist/server.js` |
| server | `npm run typecheck` / `npm run lint` / `npm test` | Type check, ESLint, Vitest |
| server | `npm run seed` | Import players (see below) |
| client | `npm run dev` / `npm run build` / `npm run preview` | Vite dev server / type check + production build / serve the build |
| client | `npm test` / `npm run test:watch` / `npm run lint` | Vitest, ESLint |
| both | `npm run format` / `npm run format:check` | Prettier |

Husky + lint-staged run lint and format on commit.

---

## Environment variables

### `server/.env`

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | no | `development` (default), `production` or `test` |
| `PORT` | no | API port, default `4000` |
| `CLIENT_ORIGIN` | prod | Frontend origin allowed by CORS (credentials on); also the base of email and OAuth redirect links |
| `LOG_LEVEL` | no | pino level, default `info` |
| `MONGO_URI` | **yes** | MongoDB connection string |
| `JWT_ACCESS_SECRET` | **yes** | At least 32 characters; signs access tokens |
| `REFRESH_COOKIE_SAMESITE` | no | `lax` (default), `strict` or `none` (only if client and API are on different sites) |
| `REDIS_URL` | prod | Rate-limit store and leaderboard / OG image cache |
| `TRUST_PROXY` | no | Number of proxies in front of the API so `req.ip` is the real client (Render: `1`) |
| `SMTP_URL` | prod | e.g. `smtps://user:app-password@smtp.gmail.com:465`. Empty in dev = emails go to the log |
| `MAIL_FROM` | no | From header for outgoing mail |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | no | Set both to enable "Continue with Google" |
| `AI_CHAT_URL` | with AI coach | Full Chat Completions endpoint supporting JSON mode. Use HTTPS for hosted models |
| `AI_MODEL` | with AI coach | Model ID served by that endpoint. Leave both settings blank to disable the coach |
| `AI_API_KEY` | optional | Server-only bearer token for the provider |
| `GOOGLE_CALLBACK_URL` | prod with Google | Must be an authorized redirect URI of the OAuth client. Default `http://localhost:4000/api/v1/auth/google/callback` |
| `CLOUDINARY_URL` | seed only | Where player cutouts are re-hosted |
| `THESPORTSDB_API_KEY` | seed only | Defaults to the free test key |

### `client/.env.local`

| Variable | Description |
|---|---|
| `VITE_SOCKET_URL` | Optional Socket.IO server origin, defaults to the API origin. Set this to the public API origin when the frontend proxy only handles HTTP routes |
| `VITE_API_URL` | API base URL including `/api/v1`. Baked into the bundle at build time, so never put secrets in `VITE_*` variables |

---

## Seeding players

Players come from Kaggle's **EA Sports FC 24 complete player dataset** (stefanoleone992); cutout images are looked up on TheSportsDB and re-hosted on Cloudinary.

1. Download `male_players.csv` into `server/data/` (gitignored).
2. Set `CLOUDINARY_URL` in `server/.env`.
3. Run:

```bash
npm run seed -- --dry-run          # parse and map only: counts and samples, no DB or network
npm run seed                       # top 1,200 by rating
npm run seed -- --limit 2000 --file data/other.csv
npm run seed -- --cards-only       # re-apply card rules (Icon / Future Star) only, no images
```

**What the seed does**
1. Reads the CSV, keeps the latest version of each player, sorts by rating and takes the top N.
2. Maps each row to a `Player`: positions (primary first), the six face stats, nation, league, club, and a **price** of `round(10 × 1.1^(rating − 60))` coins (rating 60 → 10, 80 → 67, 90 → 174).
3. Applies **card rules**: age ≥ 33 and rating ≥ 85 → `marble` + tag `icon`; age ≤ 21 and (potential − rating ≥ 8 or potential ≥ 90) → `frost` + tag `future-star`.
4. Finds a cutout on TheSportsDB (~30 lookups/min on the free key, so a first full run takes 40–80 minutes) and uploads it to Cloudinary. Players with no match get a silhouette.
5. Upserts by slug (`<name>-<sofifa id>`), so player ids and the squads pointing at them survive a re-seed. Progress is cached in `data/.seed-cache.json` after every 50 players and on Ctrl+C, so an interrupted run resumes.

---

## How it works

### Authentication

```
Register / Login ──► API returns { user, accessToken } + sets httpOnly refresh_token cookie
                      │
Client keeps the access token in memory (never localStorage) and sends
`Authorization: Bearer <token>` on each request.
                      │
Access token expires (15 min) ──► request gets 401 TOKEN_EXPIRED
                      │
axios interceptor calls POST /auth/refresh once (shared by all in-flight requests),
gets a new access token + a rotated refresh cookie, and retries the request.
                      │
Page reload ──► client calls /auth/refresh on startup to restore the session.
```

- **Access token**: JWT, 15 minutes, held in memory only.
- **Refresh token**: opaque random value, 7 days, httpOnly cookie scoped to `/api/v1/auth`, stored hashed. Every refresh rotates it. Reusing an already-rotated token is treated as theft: the whole token family is revoked (`REFRESH_TOKEN_REUSED`).
- **Passwords**: bcrypt, 8+ characters, max 72 bytes.
- **Email verification**: register sends a verify link (valid 24 h). `POST /auth/verify-email` spends it. Signed-in users can resend.
- **Password reset**: `POST /auth/forgot-password` always answers 202 (so it never reveals whether an email exists) and mails a 1-hour link. Resetting signs you in and revokes every other session. Emailed tokens are single use, stored hashed, at most one email of each kind per minute per user.
- **Google sign-in**: `GET /auth/google` stores state + a PKCE verifier in a short-lived httpOnly cookie and redirects to Google. The callback finds the user by Google id, otherwise links an existing account by Google-verified email, otherwise creates one; then sets the refresh cookie and redirects into the app, which restores the session as on a reload. The button only shows if the server has Google credentials (`GET /auth/providers`).
- **Rate limits** (per IP, Redis-backed in production): see the [API reference](#api-reference).

### Squad building (free mode)
1. Choose a formation: **4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 4-1-2-1-2**. Each has 11 fixed slot ids (`gk`, `lb`, `lcb`, … `st`). Switching formation remaps your players to the new slots.
2. Click a slot to open the **player picker** (`GET /players` with your filters, paged by cursor).
3. Drag cards between slots to swap them (mouse, touch, or arrow keys).
4. OVR and chemistry update live; chemistry uses the same pure function as the server.
5. Save (`POST /squads`), then edit (`PATCH /squads/:id`) from your Collection. The server recomputes OVR, chemistry and cost on every save; you can't send them.

The builder's state lives in Redux (not server data), so an unsaved squad survives navigating around the app.

### AI coach

Set the AI variables in `server/.env` and restart the API. In Free build or Budget build, open **Setup → AI coach**. Try “counter-attacking XI under 900 coins”. The model translates the prompt into tactical priorities and a coin limit. The server fills the selected formation from the player database. Review the picks, cost, rating and chemistry before applying. Applying starts a fresh XI and clears any captain and remix link. Save separately as usual. A prompt limit applies to the suggestion only. Budget mode keeps enforcing its tier after edits.

With all 11 slots filled, **Analyze XI** asks for a strength, a weakness and a tactical adjustment. The provider receives your prompt and formation for builds, or formation, player names, football attributes and chemistry for analysis. Avoid personal information in prompts.

### Live snake draft

From Play Draft, choose multiplayer and create a room. Share its eight-character code with up to three other signed-in managers. The host starts once everyone is connected. The first round follows join order and each subsequent round reverses it. Each 4-3-3 slot gets six shared cards. A missed 30-second turn takes the highest-rated remaining card.

Return to `/draft/live` on the same account to reconnect. Lobby seats are held for one minute offline. During play the clock keeps running. Lobbies expire after 15 minutes and finished rooms give each manager 15 minutes to save a private Free Build squad before the results disappear.

Run a single API process with Socket.IO reachable at `/socket.io/`. The `/live` namespace uses the existing access token. Restarting the process clears rooms. Saved squads remain in MongoDB.

### Draft mode
```
POST /drafts                    → status "captain": a 5-card captain pack (players rated 84+)
POST /drafts/:id/captain        → pick the captain, a formation and the captain's slot → status "drafting"
repeat for each empty slot:
  POST /drafts/:id/open         → a 5-card pack for that slot (same pack again if you reload)
  POST /drafts/:id/pick         → take one card from it
POST /drafts/:id/finish         → name + visibility → a saved squad (mode "draft"), captain set
```
- Packs are drawn **on the server** from a stored seed, so the client can't reroll. Only one slot pack can be open at a time, so you can't browse ahead.
- Each card first rolls a rating band, then a player from it. Slot packs: 90+ 5%, 86–89 13%, 80–85 37%, below 80 45%. Captain packs: 90+ 25%, 87–89 35%, 84–86 40%.
- Candidates match the slot's position first, then related positions, then the same line, then anyone.
- `GET /drafts/current` resumes a draft after a reload. Starting a new draft abandons the old one; an untouched draft expires after 24 h.
- On the client: cards deal in face down and flip one by one; 86+ get a light burst, 90+ a full walkout (screen dims, beam of light, nation flag, then the card).

### Chemistry
A pure function `calcChemistry(formation, slots)`, identical on both sides (`server/src/modules/squads/chemistry.ts` is copied byte for byte to `client/src/lib/chemistry.ts`, and a test checks).
- Each formation defines links between neighbouring slots.
- A link is worth 0–3: +1 same nation, +1 same league, +1 same club.
- A player scores 0–3: **0** if out of position; otherwise **+1** for their natural position (0 for a related one, e.g. CM in a CDM slot), plus **+2** if their links average ≥ 1.5, or **+1** if ≥ 0.75.
- Squad chemistry is the sum (max 33).

### Budget mode
Pick a cap: **Tight 650**, **Standard 900** or **Rich 1,200** coins. The picker hides players you can't afford (what's left plus the price of whoever is in the slot, since swapping refunds them). The squad stores its cap and `cost` (sum of player prices); the server returns `400 OVER_BUDGET` for any save that goes over, and the cap can't be changed later.

### Player cards
Ten original designs, chosen in this order (first match wins):
1. **Captain** slot → `halftone`
2. **Squad card theme**, if not `auto` (any design except halftone, chosen per squad)
3. The player's own `cardVariant` from the seed: `marble` (Icon) or `frost` (Future Star)
4. **In-Form** this week → `neon`. About 1 in 40 players, picked by a hash of the ISO week and player id, so it changes every Monday without a cron job.
5. Rating tier: `obsidian` 90+, `prism` 86–89, `crown` 75–85, `chrome` 65–74, `forged` below 65

There's also a `nation` theme. Cards tilt toward the pointer with a moving glare (fine pointers only, off with reduced motion). See [`docs/CARD_DESIGNS.md`](docs/CARD_DESIGNS.md); every variant is on the `/dev/cards` page in development.

### Community: visibility, likes, comments, remix
- Squads are **private** by default. Public squads appear in `/community` (newest or most liked) and can be opened by anyone, signed in or not.
- **Likes** are idempotent (like twice = still liked). You can't like your own squad.
- **Comments** are up to 280 characters; the author or the squad's owner can delete them.
- **Remix** saves a free-mode copy linked to the original. The copy defaults to private and can be public. Only remixing someone else’s squad increases the original’s remix count.
- Making a squad private hides its likes and comments too; deleting it deletes them.

### Leaderboard
`GET /leaderboard?period=week|all&sort=likes|ovr|chemistry`, built with MongoDB aggregation and cached in Redis for 60 s.
- **week + likes**: likes received in the last 7 days. **week + ovr/chemistry**: squads created in the last 7 days.
- Only public squads with players count. Equal scores share a rank (1, 2, 2, 4).

### Match simulator
1. Pick one of your complete squads (11 players) and an opponent: a squad id, or `random` (someone else's public squad within ±4 OVR, else any).
2. The server runs `simulateMatch(home, away, seed)`, a pure stats model: line strengths and chemistry decide possession and how many chances each side makes; shooter vs keeper decides each chance's quality (big chance, in the box, header, long shot, penalty); dice decide the rest. Same seed + lineups = same match.
3. The result is stored as a **snapshot** (lineups, stats, events, ratings), so it never changes if the squads are later edited.
4. The report page replays it as a ticker (goals, saves, misses, yellows), then shows the score, possession, shots, xG, player ratings (3–10) and player of the match.
5. A match is public only if both squads were public at kick-off.

### Sharing and export
- **Share links**: `/s/:id` (squad) and `/m/:id` (match) are served by the API as small HTML pages with Open Graph/Twitter tags, then redirect into the app. Social previews get a 1200×630 PNG from `/og/s/:id.png` or `/og/m/:id.png`, rendered with satori → resvg and cached in Redis for 24 h (keyed by id + last update).
- **Export as image**: the squad viewer renders an export frame and downloads it as a PNG (html-to-image, fonts embedded).

### Errors, validation and security
- Every success is `{ data, meta? }`; every failure is `{ error: { code, message, details? } }`.
- Every body, query and params object is validated with Zod; unknown keys are rejected where the server owns a field (OVR, chemistry, cost, owner, counts).
- `helmet`, CORS restricted to `CLIENT_ORIGIN` with credentials, JSON bodies capped at 100 kb, per-IP rate limits, pino request logs.

---

## API reference

Base URL: `http://localhost:4000/api/v1` (share routes are at the API root, see the end).

**Auth column:** — public · 🔓 optional (more data if signed in) · 🔒 requires `Authorization: Bearer <accessToken>`

### Response format
```jsonc
// success
{ "data": { ... }, "meta": { "nextCursor": "…", "limit": 24 } }
// error
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "path": "body.email", "message": "Enter a valid email" }] } }
```
Lists use **cursor pagination**: pass `meta.nextCursor` back as `?cursor=` until it's `null`.

### Health
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | — | `{ status: "ok", uptime, env }` |

### Auth (`/auth`)
| Method | Path | Auth | Body | Response | Rate limit (per IP) |
|---|---|---|---|---|---|
| POST | `/auth/register` | — | `{ name, email, password }` | `201 { user, accessToken }` + refresh cookie; sends a verify email | 5 / hour |
| POST | `/auth/login` | — | `{ email, password }` | `{ user, accessToken }` + cookie | 10 **failed** / 15 min |
| POST | `/auth/refresh` | cookie | — | `{ user, accessToken }` + rotated cookie | 30 / 15 min |
| POST | `/auth/logout` | cookie | — | `204`, revokes the refresh token, clears the cookie | — |
| GET | `/auth/me` | 🔒 | — | `{ user }` | — |
| POST | `/auth/verify-email` | — | `{ token }` | `204` | 20 / 15 min |
| POST | `/auth/resend-verification` | 🔒 | — | `204` (`409 EMAIL_ALREADY_VERIFIED`) | 5 / hour |
| POST | `/auth/forgot-password` | — | `{ email }` | `202` always | 5 / hour |
| POST | `/auth/reset-password` | — | `{ token, password }` | `{ user, accessToken }` + cookie; other sessions revoked | 10 / 15 min |
| GET | `/auth/providers` | — | — | `{ google: boolean }` | — |
| GET | `/auth/google?next=/path` | — | — | `302` to Google | 20 / 15 min |
| GET | `/auth/google/callback` | — | — | `303` to `CLIENT_ORIGIN + next`, or to `/login?oauth_error=unavailable\|cancelled\|email_unverified\|account_conflict\|failed` | 20 / 15 min |

A rate-limited request gets `429 RATE_LIMITED` with a `Retry-After` header and `details.retryAfter` (seconds).

### Players and lookups
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/players` | — | Rating descending. Query: `position` (e.g. `CB`, or a group: `GK`/`DEF`/`MID`/`FWD`), `nation`, `league`, `minRating`, `maxRating`, `maxPrice`, `q` (name search, accent-insensitive), `cursor`, `limit` (≤ 100, default 24). In-form players get the `in-form` tag |
| GET | `/players/:id` | — | One player |
| GET | `/meta/nations` | — | `[{ name, code, count }]` A–Z, cached 10 min |
| GET | `/meta/leagues` | — | `[{ name, count }]` A–Z, cached 10 min |

Player shape (example values):
```jsonc
{ "id": "…", "slug": "kylian-mbappe-231747", "name": "Kylian Mbappé", "nation": "France", "nationCode": "fr",
  "league": "Ligue 1", "club": "Paris SG", "positions": ["ST", "LW"], "rating": 91,
  "stats": { "pac": 97, "sho": 90, "pas": 80, "dri": 92, "def": 36, "phy": 78 },
  "price": 174, "imageUrl": "https://res.cloudinary.com/…", "cardVariant": null, "tags": [] }
```

### Squads (`/squads`)
| Method | Path | Auth | Body / query | Description |
|---|---|---|---|---|
| GET | `/squads/me` | 🔒 | — | All your squads, newest first (max 100 per user) |
| POST | `/squads` | 🔒 | `{ name, formation, slots?, visibility?, cardTheme?, captainSlot?, budget? }` | `201`. `slots` = `[{ slotId, player }]` (≤ 11, no repeats). `budget` (650/900/1200) makes a budget squad. Errors: `OVER_BUDGET`, `SQUAD_LIMIT_REACHED` |
| GET | `/squads/:id` | 🔓 | — | Public: anyone. Private: owner only (others get 404). Includes populated players, `owner { id, name, avatar }`, `likedByMe`, `remixSource` |
| PATCH | `/squads/:id` | 🔒 owner | any of `name, formation, slots, visibility, cardTheme, captainSlot` | Recomputes OVR, chemistry, cost; re-checks the budget |
| DELETE | `/squads/:id` | 🔒 owner | — | `204`; also deletes its likes and comments |
| POST | `/squads/:id/remix` | 🔒 | same as POST minus `budget` | `201`: your free-mode copy (private by default), `remixedFrom = :id` |

Squad shape (abridged):
```jsonc
{ "id": "…", "name": "Night Shift XI", "formation": "4-3-3", "mode": "free", "visibility": "public",
  "slots": [{ "slotId": "st", "player": { /* Player */ } }], "ovr": 87, "chemistry": 29, "cost": 1104,
  "budget": null, "cardTheme": "auto", "captainSlot": "st", "likesCount": 12, "commentsCount": 3,
  "remixesCount": 1, "remixedFrom": null, "owner": { "id": "…", "name": "Alex", "avatar": "…" },
  "createdAt": "…", "updatedAt": "…" }
```

### Community (`/squads/...`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/squads/public?sort=new\|likes&cursor=&limit=` | — | Public squads with at least one player; `limit` ≤ 24 (default 12) |
| POST | `/squads/:id/like` | 🔒 | `{ liked: true, likesCount }`, idempotent; own squad → `403 OWN_SQUAD`. 60 / min |
| DELETE | `/squads/:id/like` | 🔒 | `{ liked: false, likesCount }` |
| GET | `/squads/:id/comments?cursor=&limit=` | — | Newest first, `limit` ≤ 50 (default 20) |
| POST | `/squads/:id/comments` | 🔒 | `{ body }` (≤ 280 chars) → `201`. 20 / 10 min |
| DELETE | `/squads/:id/comments/:commentId` | 🔒 | Comment author or squad owner, else `403` → `204` |

### AI coach (`/coach`, all 🔒)

Both routes share six requests per minute per IP. Neither saves a squad.

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/build` | `{ formation, prompt, budget? }` (1–240 characters, optional budget tier) | `{ players, cost, cap, priorities, tactic }` with players keyed by slot |
| POST | `/analyze` | `{ formation, slots }` (11 picks in squad save format) | `{ strength, weakness, adjustment }` |

A formation or limit that cannot be filled returns 422 `NO_LINEUP`. Missing configuration returns 503 `COACH_DISABLED`. A timeout, provider failure or invalid model response returns 502 `COACH_UNAVAILABLE`.

### Drafts (`/drafts`, all 🔒)
| Method | Path | Body | Description |
|---|---|---|---|
| GET | `/drafts/current` | — | Your draft in progress, or `null` |
| POST | `/drafts` | — | `201`, new draft with a captain pack; abandons any draft in progress. `503 NO_PLAYERS` if the DB is empty |
| POST | `/drafts/:id/captain` | `{ playerId, formation, slotId }` | Choose the captain from the pack and fix the formation |
| POST | `/drafts/:id/open` | `{ slotId }` | Draw the 5-card pack for an empty slot |
| POST | `/drafts/:id/pick` | `{ slotId, playerId }` | Take a player from that slot's pack |
| POST | `/drafts/:id/finish` | `{ name, visibility? }` | `201`, creates the squad (mode `draft`) |

Wrong order (e.g. opening a second pack, picking from an unopened slot) → `409 DRAFT_STATE`.

### Leaderboard
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/leaderboard?period=week\|all&sort=likes\|ovr\|chemistry&limit=` | — | `[{ rank, score, squad }]`, `meta { period, sort, limit, generatedAt }`. Defaults: week, likes, 20 (max 50) |

### Matches (`/matches`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/matches` | 🔒 | `{ home: yourSquadId, away: squadId \| "random" }` → `201` full match. Errors: `SQUAD_INCOMPLETE { side }`, `NO_OPPONENT`. 30 / 10 min |
| GET | `/matches/me` | 🔒 | Your last 20 matches (no lineups or events) |
| GET | `/matches/:id` | 🔓 | Public matches for anyone; private ones only for whoever played |

Match shape (abridged):
```jsonc
{ "id": "…", "seed": 123, "visibility": "public",
  "home": { "squad": "…", "name": "…", "ovr": 87, "chemistry": 29,
            "lineup": [{ "slotId": "st", "position": "ST", "player": { /* Player */ }, "rating": 8.1 }],
            "stats": { "goals": 2, "possession": 54, "shots": 13, "onTarget": 6, "xg": 1.84, "saves": 3, "yellows": 1 } },
  "away": { /* same */ },
  "events": [{ "minute": 23, "side": "home", "type": "goal", "player": "…", "assist": "…", "chance": "box", "xg": 0.31 }],
  "playerOfMatch": { "side": "home", "player": "…" } }
```

### Share pages (API root, not `/api/v1`)
| Method | Path | Description |
|---|---|---|
| GET | `/s/:id` | Squad share page (OG + Twitter tags) → redirects to `/squad/:id` in the app; 404 page if not public |
| GET | `/m/:id` | Match share page → `/match/:id` |
| GET | `/og/s/:id.png` | 1200×630 squad preview image (public squads only), 60 / min |
| GET | `/og/m/:id.png` | Match preview image |

### Error codes
| Status | Codes |
|---|---|
| 400 | `VALIDATION_ERROR` (with `details[]`), `INVALID_ID`, `INVALID_JSON`, `BAD_REQUEST`, `OVER_BUDGET`, `SQUAD_INCOMPLETE`, `EMAIL_TOKEN_INVALID` |
| 401 | `UNAUTHORIZED`, `TOKEN_EXPIRED`, `INVALID_CREDENTIALS`, `USER_NOT_FOUND`, `REFRESH_TOKEN_INVALID`, `REFRESH_TOKEN_REUSED` |
| 403 | `FORBIDDEN`, `OWN_SQUAD` |
| 404 | `NOT_FOUND`, `NO_OPPONENT` |
| 409 | `CONFLICT`, `EMAIL_TAKEN`, `EMAIL_ALREADY_VERIFIED`, `DRAFT_STATE`, `SQUAD_LIMIT_REACHED` |
| 413 | `PAYLOAD_TOO_LARGE` |
| 429 | `RATE_LIMITED` |
| 500 / 503 | `INTERNAL_ERROR`, `NO_PLAYERS`, `MAIL_UNAVAILABLE` |

### Example: a full session with curl
```bash
API=http://localhost:4000/api/v1

# register (saves the refresh cookie to jar.txt) and keep the access token
TOKEN=$(curl -s -c jar.txt -H 'Content-Type: application/json' \
  -d '{"name":"Alex","email":"alex@example.com","password":"correct-horse"}' \
  $API/auth/register | jq -r .data.accessToken)

# find a striker
curl -s "$API/players?position=ST&minRating=85&limit=5" | jq '.data[] | {id, name, rating}'

# save a squad with one player
curl -s -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"My XI","formation":"4-3-3","slots":[{"slotId":"st","player":"<playerId>"}],"visibility":"public"}' \
  $API/squads | jq '.data | {id, ovr, chemistry}'

# later: get a fresh access token from the cookie
curl -s -b jar.txt -c jar.txt -X POST $API/auth/refresh | jq -r .data.accessToken
```

---

## Client routes

| Path | Access | Page |
|---|---|---|
| `/` | public | Home (game-style main menu) |
| `/about` | public | About |
| `/login`, `/register` | signed out | Sign in / create account (+ Google) |
| `/forgot-password`, `/reset-password`, `/verify-email` | public | Email flows (links carry `?token=`) |
| `/draft` | signed in | Free build |
| `/draft/budget` | signed in | Budget build |
| `/draft/live` | signed in | Live multiplayer snake draft |
| `/draft/play` | signed in | Draft mode (packs) |
| `/collection` | signed in | My squads |
| `/match` | signed in | Match setup |
| `/match/:matchId` | public | Match report |
| `/squad/:squadId` | public | Squad viewer (share, export, like, comment, remix) |
| `/community` | public | Public squads feed |
| `/leaderboard` | public | Leaderboard |
| `/s/:id`, `/m/:id` | public | Share links, forwarded to the squad or match page |
| `/dev/cards`, `/dev/design` | dev only | Card and design-token playgrounds |

---

## Testing and quality

[GitHub Actions CI](.github/workflows/ci.yml) checks both apps independently on every push and pull request. Each job uses Node 22 on Ubuntu and installs dependencies with `npm ci`. The client build includes type checking. After installing dependencies, run the same checks from the repository root.

```bash
(cd server && npm run lint && npm run typecheck && npm test && npm run build)
(cd client && npm run lint && npm test && npm run build)
```

- **Server**: Vitest + Supertest against an in-memory MongoDB. Covers auth (tokens, rotation, reuse detection, email flows, Google), rate limits, players, squads, community, leaderboard, drafts and their RNG, chemistry, the match engine, share/OG images, the seed mapping and env validation.
- **Client**: Vitest + Testing Library for components, hooks, slices and pure helpers (formations, chemistry parity with the server, budget, pitch keyboard, match ticker).
- Conventional Commits, one small PR per TODO item.

---

## Deployment

Build the standalone production API image from the repository root with `docker build -t squad-api ./server`. Supply production environment variables at runtime. The image includes the compiled server and share fonts and runs as the unprivileged `node` user. The Compose file is for local development.

**Upgrading an existing database.** Stop older API instances before deploying the new write paths. The API waits for the draft and squad indexes before listening. If a user has multiple drafts in `captain` or `drafting` status, MongoDB will reject the unique index. Back up the database, review the affected drafts, keep the newest active draft per user and mark older ones `abandoned` before restarting. Existing squads count toward the limit without a backfill.

- **Client → Vercel**: project root directory `client`, set `VITE_API_URL`. `vercel.json` rewrites all paths to `index.html` (SPA). In production, `/api/*`, `/s/*`, `/m/*` and `/og/*` should be rewritten to the API so cookies stay same-site and share links work.
- **API → Render or EC2** (planned): `npm run build && npm start`, with `NODE_ENV=production`, `CLIENT_ORIGIN`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `REDIS_URL`, `SMTP_URL`, `TRUST_PROXY`, the Google variables if used, and the `server/assets/` folder (fonts for OG images).

---

## Roadmap

Done: Phase 1 (backend + TypeScript), Phase 2 (cards, formations, chemistry, draft mode), Phase 2.5 (UI v2) and Phase 3 (community, leaderboard, remix, budget mode, match simulator, sharing, email flows, Google sign-in).

Next (Phase 4):
- Server deployment
- Sentry, Lighthouse ≥ 90, Playwright end-to-end tests

See [`docs/TODO.md`](docs/TODO.md).

---

## Docs index

| Doc | What's in it |
|---|---|
| [CONTEXT](docs/CONTEXT.md) | Product, goals, non-goals, glossary |
| [STACK](docs/STACK.md) | Approved libraries |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Folder layout, data models, API contract |
| [DESIGN](docs/DESIGN.md) | Design tokens, motion rules |
| [CARD_DESIGNS](docs/CARD_DESIGNS.md) | The 10 card variants and their rules |
| [DECISIONS](docs/DECISIONS.md) | Settled decisions and why |
| [TODO](docs/TODO.md) / [PROGRESS](docs/PROGRESS.md) | Plan and dated log |
| [server/README](server/README.md) | API-only quick start and seeding |
| [client/README.legacy](client/README.legacy.md) | The original hackathon version |

## Credits
Player data: EA Sports FC 24 complete player dataset (Kaggle, stefanoleone992). Player images: TheSportsDB. Fonts for share images: OFL-licensed, in `server/assets/fonts`.
