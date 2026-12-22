# Stack

Only these libraries are approved. Propose additions in `DECISIONS.md` first.

## Client (`client/`)
| Area | Choice | Notes |
|---|---|---|
| Framework | React 19 + Vite | existing |
| Language | TypeScript | migrate from JS in Phase 1 |
| Styling | Tailwind CSS v4 + CSS custom properties | card variants use plain CSS files |
| UI primitives | shadcn/ui (Radix) | dialogs, drawers, tooltips, tabs. Runtime deps: `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, `sonner` (toasts). Not `next-themes` or `cn` |
| Routing | React Router v7 | existing |
| Server state | TanStack Query v5 | all API data |
| Client state | Redux Toolkit | active draft / UI only |
| Forms | react-hook-form + Zod (`@hookform/resolvers`) | |
| HTTP | axios (one instance, interceptors for refresh) | existing dep |
| UI motion | **Motion** (`motion`, import from `motion/react`) | layout/`layoutId`, AnimatePresence, springs, gestures |
| Sequenced motion | **GSAP** + `@gsap/react` (`useGSAP`) | draft reveal, landing hero, SplitText, Flip, ScrollTrigger. Free incl. all plugins |
| Drag & drop | dnd-kit | pitch slot swapping |
| Micro animations | dotLottie (`@lottiefiles/dotlottie-react`) | loaders, empty states |
| Optional | Rive (`@rive-app/react-canvas`), React Three Fiber + drei | Phase 4 only |
| Extras | canvas-confetti, Lenis, html-to-image, Recharts (stat radar) | |
| Icons | lucide-react | drop react-icons over time |
| Realtime | socket.io-client | Live draft |
| Tests | Vitest + Testing Library, Playwright (e2e) | |
| Errors | Sentry | |

## Server (`server/`)
| Area | Choice |
|---|---|
| Runtime | Node.js 22.x from 22.13.0, 24.x, or 26+ (both apps) |
| Framework | Express 5 + TypeScript |
| DB | MongoDB + Mongoose |
| Cache / rate-limit / sessions | Redis (ioredis) |
| Validation | Zod |
| Auth | JWT access (15m, `jsonwebtoken`) + opaque refresh (7d, rotating, httpOnly cookie), bcrypt, Passport Google OAuth (`passport` 0.7, `passport-google-oauth20` 2) |
| Email | Nodemailer |
| Media | Cloudinary (player cutouts) |
| Share images | satori + @resvg/resvg-js (OG PNGs, fonts vendored in `server/assets/fonts`, OFL) |
| Realtime | Socket.IO (live draft), socket.io-client for integration tests |
| AI | Configurable Chat Completions API with JSON mode via Node fetch, Zod response validation |
| Security | helmet, cors, express-rate-limit (Redis store), cookie-parser |
| Logging | pino + pino-http (pino-pretty in dev) |
| Tests | Vitest + Supertest + mongodb-memory-server |
| Dev / build | tsx (watch), tsc → `dist/` |
| Docs | OpenAPI (zod-to-openapi) |

## Tooling / DevOps
ESLint + Prettier, Husky + lint-staged, Docker + Docker Compose (api, mongo, redis), GitHub Actions (lint → test → build), Vercel (client), Render or EC2 (server), Sentry.
