# ⚽ Squad Draft Studio (v2 rebuild)

An EA FC–inspired squad draft app, rebuilt from a client-only hackathon project into a full-stack, production-grade app: real draft mode, chemistry, multiple formations, original animated player cards, community squads and live multiplayer drafts.

- **v1 (live):** https://mini-hackathon-peach.vercel.app/ (docs: [`client/README.legacy.md`](client/README.legacy.md))
- **Status:** see [`docs/PROGRESS.md`](docs/PROGRESS.md)

## Structure
```
client/   React 19 + Vite + Tailwind (→ TypeScript)
server/   Express 5 + TypeScript + MongoDB + Redis
docs/     Plan, architecture, design and progress
```

## Run
```bash
# API: needs MongoDB at MONGO_URI; set JWT_ACCESS_SECRET in .env
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:4000/api/v1/health

# Client
cd client && cp .env.example .env.local && npm install && npm run dev   # http://localhost:5173
```

## Docs
[Context](docs/CONTEXT.md) · [Stack](docs/STACK.md) · [Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN.md) · [Card designs](docs/CARD_DESIGNS.md) · [Decisions](docs/DECISIONS.md) · [TODO](docs/TODO.md) · [Progress](docs/PROGRESS.md)
