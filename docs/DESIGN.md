# Design System

> **UI v2 in progress (Phase 2.5, DECISIONS 039).** The "Direction" and token sections below are rewritten by the first 2.5 item, toward a more modern, gamified look: HUD panels, rarity glows, game-menu layouts, punchy game-style buttons and motion. Until then this file describes the Phase 2 look.

## Direction
"Stadium at night": blue-tinted blacks, floodlit edges, crisp type, cards as the hero. Premium and game-like, but readable and fast. Evolves v1's black + blue identity.

Locked in Phase 2 (DECISIONS 025):
- **Night, not void.** Every background layer is a blue-tinted near-black, so the brand blue looks lit rather than pasted on (R4, shortwave). Layers are told apart by lightness; hairlines only where two layers touch.
- **One blue, one volt.** Electric blue is the brand (selection, links, focus, secondary CTAs). Volt yellow-green is the accent for *the one thing to press* on a screen (Start draft, Confirm pick) and for "live/new". Never two volt CTAs side by side (R1, xbox, beardmeatsfood).
- **Light comes from above.** Elevated surfaces get a 1px top highlight (`inset 0 1px 0`) and a dark drop. Page and overlays can carry the `floodlight` wash. Glows are for hover/selected only, never decoration.
- **Words in Outfit, numbers in Kodchasan.** Big moments use `display-sport` (heavy, uppercase, slanted) instead of a new font.
- **Colour lives on the cards.** Chrome stays blue/neutral so the tier colours (bronze → obsidian) carry rarity.

Source of truth for values: `client/src/styles/tokens.css` (CSS), `client/src/lib/motion.ts` (JS motion). Change the doc and the file together. Dev preview: `/dev/design` (dev server only) shows every token, live contrast ratios and every primitive; `/dev/cards` shows every card variant × size with toggles.

## Colour (dark only)
### Background layers
| Token | Value | Utility | Use |
|---|---|---|---|
| `--bg` | `#070a12` | `bg-bg` | Page |
| `--sunken` | `#04060b` | `bg-sunken` | Wells, inputs |
| `--surface` | `#0f1626` | `bg-surface` | Panels, cards, nav |
| `--surface-2` | `#172036` | `bg-surface-2` | Popovers, menus, dialogs, hover |
| `--surface-3` | `#212c46` | `bg-surface-3` | Tooltips, selected, secondary buttons, skeletons |
| `--line` | `rgb(255 255 255 / .08)` | `border-line` | Hairlines |
| `--line-strong` | `rgb(255 255 255 / .14)` | `border-line-strong` | Inputs, popover edges |
| `--floodlight` | radial wash from the top edge | `bg-floodlight` | Page, dialogs, sheets |

### Text
| Token | Value | Utility | Contrast (worst surface) |
|---|---|---|---|
| `--fg` | `#f2f5fb` | `text-fg` | 12.7 |
| `--dim` | `#9aa4bc` | `text-dim` | 5.56 (AA) |
| `--faint` | `#6b7591` | `text-faint` | 3.03: disabled text and ≥ 18px labels only |

### Brand, accent, status
| Token | Value | Utility | Notes |
|---|---|---|---|
| `--brand` | `#2a63f6` | `bg-brand` | Fill. White on it 4.98. (Was `#2f6bff`: 4.50, too close to the line.) |
| `--brand-bright` | `#6b97ff` | `text-brand-bright` | Blue *text*, links, focus ring (`--ring`), glows. ≥ 4.95 on every surface |
| `--brand-deep` | `#14307a` | `bg-brand-deep` | Gradient floors |
| `--brand-soft` | `rgb(42 99 246 / .16)` | `bg-brand-soft` | Selected wash |
| `--brand-fg` | `#ffffff` | `text-brand-fg` | Text on brand |
| `--volt` | `#d4ff3a` | `bg-volt` | Accent fill. Dark ink only |
| `--volt-soft` | `rgb(212 255 58 / .14)` | `bg-volt-soft` | Accent wash |
| `--volt-fg` | `#0b1000` | `text-volt-fg` | Text on volt (16.7) |
| `--success` | `#34d399` | `text-success` | |
| `--warning` | `#fbbf24` | `text-warning` | |
| `--danger` | `#fb7185` | `text-danger` | Danger *text*, invalid rings |
| `--danger-solid` / `--danger-fg` | `#d61c45` / `#fff` | `bg-danger-solid` | Destructive buttons and badges (5.11) |

### Chemistry, pitch
| Token | Value | Meaning |
|---|---|---|
| `--chem-0` | `#f87171` | No link |
| `--chem-1` | `#fbbf24` | Weak |
| `--chem-2` | `#a3e635` | Good |
| `--chem-3` | `#34d399` | Perfect |
| `--pitch` / `--pitch-stripe` | `#0b3a27` / `#0e4530` | Night pitch + mowing stripe |
| `--pitch-line` | `rgb(255 255 255 / .16)` | Markings |

### Card tiers
Base / highlight / ink per variant (`--tier-<id>`, `--tier-<id>-hi`, `--tier-<id>-ink`; utilities `bg-tier-<id>`). Colour only: frame shapes and materials come with each variant in `CARD_DESIGNS.md`. Ink on base is ≥ 5.35 for all ten.

| Tier | Base | Highlight | Ink |
|---|---|---|---|
| forged | `#8a5a35` | `#d39a66` | `#fff3e6` |
| chrome | `#9aa7bd` | `#e6ecf5` | `#0c111c` |
| crown | `#d4aa45` | `#f6dc84` | `#1d1404` |
| prism | `#d9b44a` | `#7fe3ff` (holo) | `#1d1404` |
| obsidian | `#0c0c12` | `#d6b25e` (gold hairline) | `#f5e7c2` |
| neon | `#0a0716` | `#22e3ff` + alt `#ff3df0` | `#eafcff` |
| marble | `#efe9dd` | `#c9a24a` (gold vein) | `#1e1a14` |
| frost | `#bfe3ff` | `#f2faff` | `#0b2236` |
| nation | `#1e40af` | `#ffffff` | `#ffffff`: fallbacks. Real cards use `--n1`/`--n2`/`--n3`/`--nation-ink`, set inline from `nationPalette.ts` (ink = white or near-black, whichever passes AA on `--n1`) |
| halftone | `#ffd23f` | `#ff4d4d` | `#0b0b0b` |

### shadcn/ui bridge
shadcn's semantic names (`--background`, `--primary`, `--muted`, `--border`, `--ring`…) are mapped onto ours in `tokens.css`. Careful: shadcn's **`accent` is the subtle hover surface** (`--surface-3`). Our accent colour is **`volt`**.

## Type
Fonts: **Outfit** (`font-ui`, words) and **Kodchasan** (`font-num`, ratings, stats, prices, counters). Numbers that change or line up get `nums-tabular`. `font-sans` keeps Tailwind's default until pages migrate (redesign items switch them to `font-ui`).

| Utility | Size / line-height / weight / tracking | Use |
|---|---|---|
| `text-display` | clamp(44px → 72px) / 0.95 / 800 / -0.03em | Hero lines |
| `+ display-sport` | 900, italic (synthesised), uppercase, -0.02em | Opt-in hero treatment, display sizes only |
| `text-h1` | clamp(34px → 44px) / 1.05 / 700 / -0.02em | Page titles |
| `text-h2` | 32 / 1.1 / 700 / -0.015em | Section titles |
| `text-h3` | 24 / 1.2 / 600 / -0.01em | Panel, dialog and sheet titles |
| `text-title` | 18 / 1.35 / 600 | Card/list titles, player names |
| `text-body` | 16 / 1.55 | Body |
| `text-small` | 14 / 1.45 | UI text, secondary copy |
| `text-caption` | 12 / 1.4 / +0.01em | Meta |
| `text-micro` | 11 / 1.3 / 600 / +0.08em | Stat labels (PAC, SHO…), uppercase |
| `text-rating-xl` | Kodchasan 64 / 1 / 700 | `lg` card, detail drawer |
| `text-rating` | Kodchasan 32 / 1 / 700 | `md` card rating, squad OVR |
| `text-stat` | Kodchasan 15 / 1 / 600 | Stat values (tabular) |

## Spacing, layout
- 4px grid: Tailwind's spacing scale unchanged (`p-1` = 4px).
- `--space-gutter`: `clamp(16px, 4vw, 32px)`, page side padding (`px-(--space-gutter)`).
- `--space-section`: `clamp(72px, 10vw, 140px)`, vertical rhythm between page sections.
- `max-w-page`: 80rem / 1280px content column.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536) plus **`xs` 480**. Mobile-first. Pitch view: full-width on mobile with mini cards; side picker panel on `lg+`.

## Radii
| Utility | Value | Use |
|---|---|---|
| `rounded-chip` | 6px | Badges, tags |
| `rounded-control` | 10px | Buttons, inputs, menu items, tabs (= shadcn `--radius`) |
| `rounded-panel` | 14px | Cards, popovers, dialogs, menus |
| `rounded-sheet` | 22px | Sheet inner edge, hero panels |

Tailwind's `rounded-sm/md/lg/xl` keep their stock values (legacy pages use them).

## Shadows and glows
| Utility | Use |
|---|---|
| `shadow-e1` | Resting panels, inputs: top highlight + 1–2px drop |
| `shadow-e2` | Menus, tooltips, active tab |
| `shadow-e3` | Dialogs, sheets, toasts |
| `shadow-glow` | Brand hover/selected (blue ring + bloom) |
| `shadow-glow-volt` | Volt CTA hover |
| `shadow-glow-gold` | Elite (90+) highlight |
| `shadow-glow-danger` | Destructive hover |
| `drop-shadow-glow` | Glowing text/icons (filter) |

## Z-index
Use as `z-(--z-<name>)`: `base` 0 · `raised` 10 · `sticky` 20 · `nav` 30 · `overlay` 40 · `modal` 50 (dialog, sheet) · `popover` 60 (menus, so they work inside dialogs) · `toast` 70 · `tooltip` 80.

## Motion tokens
| Token | CSS | JS (`lib/motion.ts`) | Use |
|---|---|---|---|
| instant | `--dur-instant` 80ms | `duration.instant` | Press feedback |
| fast | `--dur-fast` 150ms | `duration.fast` | Hover, menus |
| base | `--dur-base` 250ms | `duration.base` | Enter/exit, dialogs |
| slow | `--dur-slow` 350ms | `duration.slow` | Sheets, larger moves |
| slower | `--dur-slower` 600ms | `duration.slower` | Chemistry lines, showcases |
| count | `--dur-count` 800ms | `duration.count` | Number counters |

Easings (`ease-*` utilities and `ease.*` in JS): **glide** `cubic-bezier(.16,1,.3,1)` default enter · **swift** `(.25,1,.5,1)` hover/UI · **surge** `(.76,0,.24,1)` big in-out moves · **pop** `(.34,1.56,.64,1)` overshoot (badges, reveal thud).

Springs (`spring.*` in `lib/motion.ts`): **press** 400/30 · **flight** 260/26 (card → slot) · **soft** 170/24 (panels) · **thud** 520/18 (90+ reveal). Stagger: `stagger.tight` 0.04s, `stagger.base` 0.08s.

## Motion rules
| Use | Tool | Duration / easing |
|---|---|---|
| Hover / press | Motion | `spring.press` |
| Enter / exit | Motion `AnimatePresence` | `duration.base`–`slow`, `ease.glide` |
| Card → slot | Motion `layoutId` | `spring.flight` |
| Draft reveal, hero intro | GSAP timeline | 1.5–3s total, skippable |
| Chemistry lines | Motion `pathLength` | `duration.slower`, `stagger.tight` |
| Number counters | Motion `animate()` / AnimateNumber | `duration.count` |
| Route change | Motion `AnimatePresence mode="wait"` (`AnimatedOutlet`) | out `fast` fade, in `base` glide fade + 12px rise |

- Animate only `transform`, `opacity`, `filter`. Add `will-change` only while animating. shadcn primitives were narrowed from `transition-all` accordingly; colour/shadow changes on hover snap.
- `prefers-reduced-motion`: one `<MotionConfig reducedMotion="user">` at the root (`main.tsx`), so every Motion animation and `useReducedMotionConfig()` follow the OS; nested configs only add transitions. Read it with `useReducedMotionConfig()` (not `useReducedMotion()`, which ignores a forced config like `/dev/cards`'). Start `initial` values in place when reduced, or the first frame shows the offset. CSS idle pulses (`animate-pulse/ping/bounce`) stop; spinners keep turning. No tilt, no holo movement, no reveal sequence (cards appear instantly face-up), fades only. Use `useReducedMotion()` and `gsap.matchMedia()`. `tokens.css` already pins tw-animate-css's enter/exit scale/translate/rotate to identity under reduced motion, so every shadcn zoom/slide becomes a plain fade.
- Every long sequence has a **Skip** button.
- Pause expensive effects (holo, particles) for off-screen cards (IntersectionObserver).
- Touch devices: no pointer tilt. Use a slow auto-shimmer instead (optional gyro later).
- Budget: 60fps on a mid-range Android. Max ~2 cards with full holo animating at once.

## UI primitives
shadcn/ui (Radix) in `client/src/components/ui/`: button (`default` blue, `volt`, `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `sm` 32 / `default` 40 / `lg` 48), badge (incl. `volt`), dialog, sheet, tabs (`default`, `line`), tooltip, input, skeleton, dropdown-menu, sonner. They are our files: edit them, but keep shadcn's structure so `npx shadcn add` diffs stay readable. Mount `<TooltipProvider>` and `<Toaster />` once at the root when the first page uses them.

## States
Every data view has loading (skeleton shimmer), empty (glyph + CTA), and error (retry) states. Use `components/feedback`: `StatusView` (`tone` empty/error, `size` page/inline, a lucide glyph in a tinted ring that bobs when empty and pops in on error), `ApiErrorView` (a failed query: title from `errorTitle`, the API's message, Try again), `PageFallback` (lazy chunk / session restore, spinner after 400ms). Skeletons mirror the real layout (`SquadCardSkeleton`, `SquadViewerSkeleton`, `CardSkeleton`). Lottie stays planned for authored animations (DECISIONS 038).

## Accessibility
Keyboard-operable picker and pitch (dnd-kit keyboard sensor), visible focus rings (`ring-ring/60`, brand-bright), contrast AA on all text: `fg`, `dim`, `brand-bright`, `volt`, status and chemistry colours pass on every surface (live table at `/dev/design`); `faint` is disabled/large-only. Check every card variant too. `aria-label` on cards ("Mbappé, ST, 91 rated, France").

## References
What was taken from each source. Nothing copied: no assets, art, logos or code.

**Local mood board** (`reference images/`, gitignored):
| Ref | Taken |
|---|---|
| R1: red/volt shooter landing | One acid-volt CTA on dark; condensed italic hero energy (→ `display-sport`); stat stack = small label over big number; hairline dividers |
| R2: maroon game dashboard | Surfaces separated by lightness, not borders; large panel radii; a single warm hero accent |
| R3: pastel light dashboard | Only the stat-card-with-sparkline idea for later dashboards. Light theme rejected |
| R4: navy gamestore | Closest match: blue-tinted black, muted blue selection fill, bright-blue badge sparingly, centre card lifted with neighbours dimmed |
| R5: card-art grid | Tier palette families (bronze, silver, gold, holo, black-gold, white-gold) on deep indigo. Colours only |
| R6: character cards | Coloured edge rail and neon rim on the selected card; big name over art (ideas for card variants) |
| R7: purple store | Flat near-black cards with icon chips on section heads; discount badge shape. Purple rejected |

**Inspo archive** (`get_design_system` on the three strongest):
- **xbox.com**: dark charcoal with a single lime CTA (`#7dc40e`), 0/50px radii. Confirms volt-on-dark as a gaming CTA convention.
- **shortwave.com**: `--primary #356AFF` on `--bg #0F0F16`, card `#161620`, `rgba(255,255,255,.12)` borders, three text-emphasis tiers. Basis for the blue-black ramp, white-alpha hairlines and the fg/dim/faint split.
- **beardmeatsfood.co.uk**: neon `#e0ff00` on `#1a1a1a` with heavy display type. Volt paired with near-black and big type.
- Also scanned: leonardo.ai, copilot.money (blue on indigo), lusion.co (stat blocks). Not used directly.
