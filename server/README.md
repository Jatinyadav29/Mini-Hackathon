# server

Express 5 + TypeScript API (ESM, Node 20.12+). See `docs/ARCHITECTURE.md` for the layout and API contract.

```bash
cp .env.example .env  # needs MongoDB at MONGO_URI (local mongod or Atlas); Redis at REDIS_URL is optional in dev
npm install
npm run dev        # http://localhost:4000/api/v1/health
npm test           # vitest + supertest
npm run build && npm start
```

## Seeding players

Imports the top players from Kaggle's **EA Sports FC 24 complete player dataset** (stefanoleone992) and re-hosts their cutouts from TheSportsDB on Cloudinary.

1. Download `male_players.csv` from that Kaggle dataset into `server/data/` (gitignored).
2. Set `CLOUDINARY_URL` in `server/.env` (Cloudinary dashboard → API Keys → "API environment variable"). `THESPORTSDB_API_KEY` is optional (defaults to the free test key).
3. Run it:

```bash
npm run seed -- --dry-run          # parse + map only, prints counts and samples, no DB/network
npm run seed                       # top 1200 by rating (needs MongoDB at MONGO_URI)
npm run seed -- --limit 2000 --file data/other.csv
npm run seed -- --cards-only       # re-apply card rules (Icon/Future Star) to seeded players: DB only, no images
```

Card rules (`src/scripts/seed/cardRules.ts`, CARD_DESIGNS.md → "Themed variant rules") run on every seed: age ≥ 33 and rating ≥ 85 → `marble` + tag `icon`; age ≤ 21 and (potential − rating ≥ 8 or potential ≥ 90) → `frost` + tag `future-star`. Ages and potentials are the dataset's. A DB seeded before these rules only needs `--cards-only`.

The free TheSportsDB key allows about 30 lookups a minute, so the first full run takes roughly 40–80 minutes. Progress is saved to `data/.seed-cache.json` after every batch of 50 (and on Ctrl+C), so re-running resumes and a later re-seed only re-writes the data. Players are upserted by slug (`<name>-<sofifa id>`), so their `_id`s (and squads pointing at them) survive re-seeding. Players with no cutout match get our own silhouette image.
