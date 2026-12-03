# Design System

## Direction
"Stadium at night": deep blacks, floodlight glows, crisp type, cards as the hero. Premium and game-like, but readable and fast. Evolves v1's black + blue identity.

## Tokens (`client/src/styles/tokens.css`)
```css
--bg: #05060a; --bg-elev: #0c0f17; --bg-card: #111522;
--line: rgba(255,255,255,.08); --text: #f3f5fa; --text-dim: #8b93a7;
--brand: #2f6bff; --brand-glow: #5b8cff;
--pitch: #0f3d2a; --pitch-line: rgba(255,255,255,.14);
--chem-0: #ef4444; --chem-1: #f59e0b; --chem-2: #84cc16; --chem-3: #22c55e;
--radius-sm: 8px; --radius: 14px; --radius-lg: 22px;
```
Fonts: **Outfit** (UI / headings), **Kodchasan** (ratings, badges, numbers). Use tabular numbers for stats.

## Layout
Mobile-first. Breakpoints: Tailwind defaults. Pitch view: full-width on mobile with mini cards; side picker panel on `lg+`.

## Motion rules
| Use | Tool | Duration / easing |
|---|---|---|
| Hover / press | Motion | spring `{stiffness: 400, damping: 30}` |
| Enter / exit | Motion `AnimatePresence` | 0.25–0.35s, `easeOut` |
| Card → slot | Motion `layoutId` | spring `{stiffness: 260, damping: 26}` |
| Draft reveal, hero intro | GSAP timeline | 1.5–3s total, skippable |
| Chemistry lines | Motion `pathLength` | 0.6s stagger 0.04s |
| Number counters | Motion `animate()` / AnimateNumber | 0.8s |

- Animate only `transform`, `opacity`, `filter`. Add `will-change` only while animating.
- `prefers-reduced-motion`: no tilt, no holo movement, no reveal sequence (cards appear instantly face-up), fades only. Use `useReducedMotion()` and `gsap.matchMedia()`.
- Every long sequence has a **Skip** button.
- Pause expensive effects (holo, particles) for off-screen cards (IntersectionObserver).
- Touch devices: no pointer tilt. Use a slow auto-shimmer instead (optional gyro later).
- Budget: 60fps on a mid-range Android. Max ~2 cards with full holo animating at once.

## States
Every data view has loading (skeleton shimmer), empty (Lottie + CTA), and error (retry) states.

## Accessibility
Keyboard-operable picker and pitch (dnd-kit keyboard sensor), visible focus rings, contrast AA on all card text (check every variant), `aria-label` on cards ("Mbappé, ST, 91 rated, France").
