# Context

## The product
**Squad Draft Studio** is an EA FC–inspired squad builder. You draft real international players into a formation, chase the best rating + chemistry, save and share squads, and play friends in live drafts.

## Where it came from
- Built as a mini-hackathon project (Sheryians Cohort 3.0). Live v1: https://mini-hackathon-peach.vercel.app/
- v1 = React 19 + Redux Toolkit + Tailwind v4, **client-only**:
  - 125 players in a static JSON file (`client/src/data/worldcup_players.json`), images hotlinked from thesportsdb.
  - A single fixed 4-3-3 formation; you pick any player for a slot (no real "draft").
  - Auth is fake: users and plain-text passwords sit in `localStorage`.
  - Squads live in `localStorage`, so share links don't work across devices.
- v1 docs: `client/README.legacy.md`.

## Why rebuild
A personal proof-of-work project: production-level full-stack architecture, a premium animated UI, and real gameplay depth. It should be portfolio and resume worthy.

## Goals (v2)
1. Real backend: secure auth, persistent squads, a large player database.
2. Real game: draft mode, multiple formations, chemistry, budget mode.
3. Community: public squads, likes, leaderboard, remix.
4. Premium UI: multiple original card designs, smooth production-grade motion.
5. Production practices: TS, tests, CI, Docker, monitoring.

## Non-goals
- Not an EA clone: no EA branding, assets or exact card art.
- No real-money or gambling mechanics. "Coins" are purely in-game.
- No native mobile app (responsive web only).

## Users
Football / FC fans who like building dream XIs and sharing them; friends drafting against each other.

## Glossary
- **OVR**: overall rating (0–99).
- **Slot**: a position on the pitch within a formation (e.g. `LW`, `ST`, `CB1`).
- **Chemistry**: 0–3 points per player from links (same nation / league / club) and playing in position. Squad max 33.
- **Draft mode**: for each slot you're offered 5 server-generated candidates and pick 1.
- **Card variant**: the visual design a player card uses (see `CARD_DESIGNS.md`).
