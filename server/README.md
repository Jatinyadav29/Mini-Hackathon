# server

Express 5 + TypeScript API (ESM, Node 20.12+). See `docs/ARCHITECTURE.md` for the layout and API contract.

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:4000/api/v1/health
npm test           # vitest + supertest
npm run build && npm start
```
