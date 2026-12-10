# Design System

## Direction (v2): "Matchday menu"
The app should feel like the menu of a polished sports game, not a website. You land in a lobby and pick a mode from big tiles. Every screen has a HUD: status up top, panels with lit edges, meters that fill, ranks that glow. It is built on the Phase 2 base ("stadium at night": blue-tinted blacks, floodlit edges, cards as the hero), which the references still support, with a game layer on top. Decided in DECISIONS 040. It replaces the visual parts of 025.

Principles:
- **Screens, not pages.** Each route is a screen with one job: a menu hub, a builder, a pack opening. Build it from panels on a dark stage, not from long scrolling sections (R4, R2). Marketing-style section stacks stay on the landing page only.
- **HUD language.** Containers are `HudPanel`s: the top-left and bottom-right corners are cut (chamfered), a 1px rim is lit from the top-left, and a short tone rail sits by the cut corner. Labels are condensed caps (`hud-label`). Numbers are big condensed readouts (`StatReadout`), never body text (R1 stat stack).
- **Pressable keys.** Everything you press is a key: chamfered, a gradient face over a darker underside. The main action is a `GameButton`: condensed italic caps, lifts and shines on hover, sinks on press. Use one volt key per screen and make the rest brand or secondary (R1, xbox). Everyday controls are shadcn `Button`s in the same key language, at their old sizes.
- **Reward colour is earned.** The rank scale (bronze → legend) and its glows mark progress and rarity only: rank badges, meters, a newly earned tier. The chrome stays blue and neutral so cards and ranks carry the colour (C1 card-art grid).
- **Light from above, glow on intent.** Panels float on a lit stage (`bg-stage`: floodlight, key light, vignette). Every raised surface has a top-edge highlight and a dark drop below. Glows appear only on hover, focus, selection and rarity, never as decoration.
- **One feature per screen.** One panel leads each screen (`HudPanel feature`). It is a step brighter, with a tone-coloured rim and a blue key light, so the panels don't all carry the same weight.
- **Motion that answers.** Everything you press responds within 80ms: lift, sink, rail snap, meter fill. Big sequences (pack reveal, walkout) stay skippable.

What v2 does *not* do: purple gradients, glowing orbs, decorative particles, monospace caps, fake 3D chrome. Brand blue and volt stay (025).

Source of truth for values: `client/src/styles/tokens.css` (CSS) and `client/src/lib/motion.ts` (JS motion). Change the doc and the file together. Dev preview: `/dev/design` (dev server only) shows every token, live contrast, the HUD components, the layout pattern demos and every primitive. `/dev/cards` shows every card variant × size.

## Colour (dark only)
### Background layers
v2 deepens the ramp slightly and makes it bluer, so panels read as lit glass over a night stage.

| Token | Value | Utility | Use |
|---|---|---|---|
| `--bg` | `#060a16` | `bg-bg` | Page base |
| `--stage` | floodlight + volt bloom (low left) + blue key light (right) + vignette | `bg-stage` | Screen backdrop (fixed, includes `--bg`) |
| `--sunken` | `#03060f` | `bg-sunken` | Wells, inputs, meter tracks, tab rails |
| `--surface` | `#0c1428` | `bg-surface` | Panels, cards, nav |
| `--surface-2` | `#131e3a` | `bg-surface-2` | Popovers, menus, dialogs, hover |
| `--surface-3` | `#1b2a4e` | `bg-surface-3` | Tooltips, selected, secondary keys, skeletons, feature panel top |
| `--glass` | `rgb(12 20 40 / .72)` | `bg-glass` | HUD over art or the pitch (with `backdrop-blur`) |
| `--line` | `rgb(255 255 255 / .08)` | `border-line` | Hairlines inside panels |
| `--line-strong` | `rgb(255 255 255 / .14)` | `border-line-strong` | Inputs |
| `--hud-edge` | `rgb(111 155 255 / .32)` | `border-hud-edge` / `ring-hud-edge` | Panel rims, popover/dialog/sheet edges, active tab |
| `--hud-edge-strong` | `rgb(111 155 255 / .7)` | `border-hud-edge-strong` | Lit corner of a rim, hover, focused inputs |
| `--floodlight` | radial wash from the top edge | `bg-floodlight` | Dialogs, sheets, small stages |

### Text
| Token | Value | Utility | Contrast (worst surface) |
|---|---|---|---|
| `--fg` | `#f2f5fb` | `text-fg` | 12.9 |
| `--dim` | `#9ba6c2` | `text-dim` | 5.80 (AA) |
| `--faint` | `#6b7799` | `text-faint` | 3.18: disabled text and ≥ 18px labels only |

### Brand, accent, status
| Token | Value | Utility | Notes |
|---|---|---|---|
| `--brand` | `#2a63f6` | `bg-brand` | Fill. White on it: 4.98 |
| `--brand-bright` | `#6f9bff` | `text-brand-bright` | Blue text, links, focus ring (`--ring`), rails, glows. ≥ 5.25 on every surface |
| `--brand-deep` | `#14307a` | `bg-brand-deep` | Gradient floors |
| `--brand-edge` | `#173a9e` | `bg-(--brand-edge)` | Underside of brand keys |
| `--brand-soft` | `rgb(42 99 246 / .16)` | `bg-brand-soft` | Selected wash |
| `--volt` | `#d4ff3a` | `bg-volt` | The one key to press; live/new. Dark ink only (16.7) |
| `--volt-edge` | `#8fb300` | `bg-(--volt-edge)` | Underside of volt keys |
| `--volt-soft` | `rgb(212 255 58 / .14)` | `bg-volt-soft` | Accent wash |
| `--success` / `--warning` / `--danger` | `#34d399` / `#fbbf24` / `#fb7185` | `text-*` | Status text, toast rails, delta chips |
| `--danger-solid` / `--danger-edge` | `#d61c45` / `#8f0f2c` | `bg-danger-solid` | Destructive keys (white on it: 5.11) |

### Rank and rarity (v2)
The UI's reward scale. It is separate from the card tiers, which belong to card art. Each colour passes AA as text on every surface (worst: legend, 5.01 on `surface-3`), and each `-ink` passes AA on its colour as a fill.

| Rank | Colour | Ink | Ink on fill |
|---|---|---|---|
| bronze | `#e09a5f` | `#1c0e04` | 8.04 |
| silver | `#c5d0e0` | `#0c111c` | 12.1 |
| gold | `#f7c948` | `#1a0f02` | 12.0 |
| elite | `#3fe0ff` | `#04141a` | 11.9 |
| legend | `#ff5fa8` | `#1a0610` | 6.92 |

Utilities: `text-rank-*`, `bg-rank-*`, `Badge variant="gold"` and so on, `RankBadge rank="elite"`. Rarity glow: set `--glow-c` to a rank colour and use `shadow-glow-rank`. On clipped shapes, use a `drop-shadow` filter on a wrapper instead.

### Chemistry, pitch, card tiers
Unchanged from Phase 2: `--chem-0..3` (`#f87171` `#fbbf24` `#a3e635` `#34d399`), `--pitch` / `--pitch-stripe` / `--pitch-line`, and the ten `--tier-<id>` base / highlight / ink sets (see `tokens.css` and `CARD_DESIGNS.md`; ink on base is ≥ 5.35 for all ten). Card CSS reads surfaces from the tokens, so it picks up the v2 ramp automatically.

### shadcn/ui bridge
shadcn's semantic names (`--background`, `--primary`, `--muted`, `--border`, `--ring`…) map onto ours in `tokens.css`. Note that shadcn's **`accent` is the subtle hover surface** (`--surface-3`). Our accent colour is **`volt`**.

## Type
Three faces, each with one job:

| Face | Utility | Job |
|---|---|---|
| **Barlow Condensed** (600–800, real italics 700–900) | `font-display`, `display-game`, `hud-label`, `text-readout*`, `text-menu` | Menu titles, game keys, HUD labels, readouts, section heads |
| **Outfit** | `font-ui` | Words: body, UI text, inputs, menus, dialogs, shadcn buttons |
| **Kodchasan** | `font-num` | Card ratings and stats only (cards are unchanged) |

Why a new display face: game menus run on condensed, heavy caps (R1's headline, FK Screamer on ploy.ai, the tight labels on xbox.com). Outfit is a wide geometric sans with no italic, so Phase 2's `display-sport` had to fake the slant and still read as a website heading. Barlow Condensed is loaded from Google Fonts through the existing `@import`, so there is no npm dependency. It has real italics and tabular figures, and its 700 weight holds up as 13px HUD labels. Kodchasan stays on the cards, so no card changes. Outfit stays for reading. Home moved to v2, so `display-sport` is now used only by the 404 page ("Offside"); remove it when that page is restyled.

| Utility | Spec | Use |
|---|---|---|
| `text-menu display-game` | Barlow clamp(48px → 96px) / 0.86 / 800 italic, uppercase | Menu screen titles ("Draft") |
| `display-game` | Barlow 800 italic, uppercase | Pair with any size: tile titles, section heads, GameButton |
| `text-readout` | Barlow 44 / 1 / 700, tabular | Big HUD numbers (OVR, chemistry) |
| `text-readout-sm` | Barlow 24 / 1 / 700, tabular | Small readouts |
| `hud-label` | Barlow 13 / 1 / 700 / +0.12em, uppercase | Labels over readouts, panel titles, HUD bar nav |
| `text-display` (+ `display-sport`) | Outfit clamp(44 → 72) / 0.95 / 800 | Legacy (404 only) |
| `text-h1` / `h2` / `h3` | Outfit 34–44 / 32 / 24 | Page, section, dialog titles |
| `text-title` | Outfit 18 / 1.35 / 600 | Player names, list titles |
| `text-body` / `small` / `caption` | Outfit 16 / 14 / 12 | Reading, UI text, meta |
| `text-micro` | Outfit 11 / 600 / +0.08em | Card stat labels |
| `text-rating-xl` / `rating` / `stat` | Kodchasan 64 / 32 / 15 | Card numbers |

`font-sans` keeps Tailwind's default until pages migrate (each page's v2 item switches it).

## Spacing, layout
- 4px grid: Tailwind's spacing scale is unchanged.
- `--space-gutter`: `clamp(16px, 4vw, 32px)`, screen side padding. `--space-section`: `clamp(72px, 10vw, 140px)`, landing only.
- `max-w-page`: 80rem / 1280px. Breakpoints: Tailwind defaults plus **`xs` 480**. Mobile-first.

### Layout patterns (v2)
Each pattern has a demo under "Layouts" on `/dev/design`. Pages adopt them in their own Phase 2.5 items.

- **HUD bar** (App shell v2, `components/layout/HudBar`): a sticky 56px glass strip. Left: the wordmark in `display-game`. Middle (md+): Draft, Build, Squads as `hud-label`s, with a volt rail under the active one that snaps between items. Right: player status (coins as a gold readout, the avatar, which opens the account menu with My squads and Sign out). The `RankBadge` emblem waits until players have a rank (Phase 3); no rank is faked. Signed out, the bar keeps the wordmark and a Sign in key (hidden on `/login` and `/register`). No About link; About is in the footer.
- **Footer** (`components/layout/Footer`): a sunken band with the wordmark, a one-line "fan project, not affiliated with EA" note, Project links (About, GitHub, Docs) and Data credits (Kaggle FC 24 dataset, TheSportsDB). Shown on the routes that had it before (not on auth screens or 404).
- **Menu hub** (Home v2): a two-column grid on `lg`. The left column holds one hero tile (`HudPanel feature`) for the main mode: a `text-menu` title, a one-line pitch, the volt `GameButton`, and a fan of cards with a gold glow over faint pitch markings. The right column holds the secondary tiles: an icon well, a `display-game` title and one line of copy. Locked modes show a lock and "Coming soon". Tiles boot in with the menu stagger. Mobile: one column, hero first, a smaller fan under the copy. Built in `features/marketing/components/MenuHub` (DECISIONS 043): a "Main menu" header (greeting by first name when signed in), the Draft hero tile with three readouts (packs, formations, card designs), and tiles for Free build, Budget build (`/draft/budget`), My squads (shows the saved count) and Community (`/community`, unlocked in Phase 3). Signed-out visitors also get the card showcase and a closing sign-up panel below the hub.
- **Sign-in screen** (Auth v2, `features/auth/components/AuthLayout`): `/login` and `/register` are one screen on `bg-stage`. lg+: two columns, art on the left (a `display-game` title, the menu card fan on pitch markings, three numbered "what you unlock" steps), and on the right one `HudPanel feature` (volt rail) holding a Sign in | Create account rail (a chamfered sunken track with a raised cell that snaps between the two links), a kicker, a `display-game` heading, the form and the volt `GameButton` submit at full width. Fields: `hud-label` label, a 48px sunken `Input` with a leading icon, a show/hide key on passwords, the error underneath in `danger`. Form errors are a sunken strip with a danger rail (`role="alert"`). Sign up adds a four-cell strength `Meter`. Below lg: the panel only. DECISIONS 044.
- **Side panel** (builder, draft): the squad HUD sits beside the pitch on `lg+` (320px) and above it on mobile. It holds two readouts (OVR, chemistry), then meters (chemistry, completion, line ratings). The picker and detail views stay right-side sheets. Built for Free build (`features/draft`, DECISIONS 045): a header ("Free build" kicker, the squad name edited in place as a `display-game` title, Reset and the volt Save key), the pitch in a chamfered HUD frame, `SquadHud` (feature panel: OVR, chemistry and, below lg, players; chemistry and completion meters in 11 cells; Attack / Midfield / Defence meters, keeper counted with the defence) and a Setup panel (formation rail, card theme, captain). Below lg the order is HUD, pitch, setup. Empty slots are chamfered sockets whose rim lights brand on hover/focus and volt under a dragged card; the captain's card carries a volt "C" chip. The picker and detail sheets got a HUD header (position well or OVR well, kicker, `display-game` title), chamfered filter rails and fact tiles, and the detail sheet's action is a volt `GameButton`.
- **Budget build** (`/draft/budget`, DECISIONS 053): the builder screen. Before a tier is picked, a start screen like draft mode's: a gold-railed feature panel ("Eleven players, one wallet"), the three tiers as chamfered radio rows (coin icon, name, one line, the cap as a gold readout; the chosen row gets a gold rim) and the volt Start key, beside the card fan and three price facts. Building: the kicker reads "Budget build · Tier" and a gold-railed Budget panel sits between the HUD and Setup (Spent meter, volt → gold past 85%; Left and Per open slot readouts; a tier rail whose tiers the picks no longer fit are disabled). The picker lists only players within the slot's allowance, shows each card's price in gold instead of the club, and says the limit in its description.
- **Draft mode** (Draft mode v2, `features/drafts`, DECISIONS 046): no draft yet → a start screen: a `HudPanel feature` (volt rail) with a `display-game` title, three numbered steps and an `xl` volt `GameButton`, beside the menu card fan on pitch markings with three readouts (packs, cards a pack, walkout). Below lg: the panel, then a smaller fan. In a draft, a header ("Draft mode" kicker, the step's `display-game` title, a three-step tracker Captain → Packs n/10 → Save with a volt rail under the current step, and New draft, which asks first) over the builder's layout: the pitch, and beside it (lg+) the gold-railed Captain panel (captain setup) or `SquadHud` over a Packs panel (cell meter, how packs work, the glow legend, "Back to the X pack" for a pack left open), which the Save panel replaces once all 11 are in. Below lg: panel(s) first, then the pitch, Packs last.
- **Pack screen** (`PackReveal`): its own full screen on `bg-stage` with a blue key light from above: a `hud-label` kicker ("ST pack"), the slot as a `display-game` title, the five cards standing on a floor light, and a glass action bar along the bottom (safe-area aware): while the pack opens, "Opening pack…" and Skip; after, the selected player (name, position, rating) or a hint, Back to pitch and the volt confirm key. Bursts use the rank scale: gold behind 86+, elite behind 90+. The walkout dims the stage, raises an elite beam, draws two light streaks, lands the flag, then the nation (`display-game`) with a position chip (elite) and a club chip.
- **Collection** (Collection v2, `features/squads`, DECISIONS 047): a header ("My squads" kicker, `display-game` "Collection", Squads and Best OVR readouts, a secondary Free build key and the volt New draft key), a Sort rail (Newest / Best OVR / Chemistry, shown from two squads) and a grid of collectible tiles (1 / 2 / 3 columns). A tile (`SquadTile`) is a `HudPanel` with a sunken chamfered art window: the squad's top three cards (captain first) fanned over faint pitch markings in the squad's card theme, a rank badge for its rarity (`squadRank` from OVR) and a Public / Private chip. Below: a mode · formation · date kicker, the name (truncated), OVR / Chem / Players readouts, and a footer with "View squad" and Delete, which asks first. The rarity sets the rail, the glow behind the fan and the hover glow. The whole tile links to the viewer and boots in with the menu stagger.
- **Squad viewer** (`/squad/:id`): the builder's grid. A header (Back key, the mode as the kicker, the name, formation · date · "by owner" for visitors), the pitch (captain wears the volt "C" chip, cards open the detail sheet) and beside it `SquadHud`. Owner: a Share panel (a Private | Public rail, then the link in a read-only field, the volt Copy link key and the system Share sheet where the browser has one) over a Card style panel (theme, captain). Visitor: a volt-railed "Your turn" panel with Start a draft. Below lg: HUD, pitch, panels.
- **About** (`/about`, About v2, DECISIONS 048): a header ("About" kicker, `display-game` "The project", a secondary Main menu key), then a two-column grid on lg: a `HudPanel feature` (volt rail: what the app is, where it came from, four readouts, the volt Play draft / Start drafting key and Source on GitHub) beside The maker (gold rail: initials emblem, bio, social keys) and Credits; under them Under the hood (stack chips by group) and Roadmap (phases as a track: check when done, volt marker and "Now" chip on the current one). One column below lg. Panels boot in with the menu stagger.
- **Mobile bottom tabs** (below `md`, signed in, `components/layout/BottomTabs`): a glass bar with five tabs (Home, Build, Draft, Squads, Community). The main mode sits raised in the middle as a chamfered volt key. The active tab gets a brand-bright icon and a rail on the bar's top edge. Respect `env(safe-area-inset-bottom)`.
- **Stage**: every screen sits on `bg-stage`. Panels float on it with `gap-4`/`gap-5`. No full-width bands.

## Shape
### Radii
Sharper than Phase 2: more like a game, less like an app.

| Utility | Value | Use |
|---|---|---|
| `rounded-chip` | 4px | Badges, tags |
| `rounded-control` | 8px | Buttons, inputs, menu items, tabs (= shadcn `--radius`) |
| `rounded-panel` | 12px | Unchamfered panels, popovers, dialogs, menus |
| `rounded-sheet` | 18px | Sheet inner edge, phone frames |

### Chamfer
`chamfer` cuts the top-left and bottom-right corners by `--cut` (default `--chamfer` 14px; `--chamfer-sm` 8px; shadcn keys 11px, badges 7px). `clip-path` clips everything outside the shape: focus rings, box-shadows and filters. So:
- On a big shape (panel, GameButton), put the chamfer on **background layers**, not on the focusable element, and put glows on a wrapper as a `drop-shadow` filter.
- On a small control that is chamfered itself (shadcn filled keys, tab cells, badges), draw the focus ring **inside** (`ring-inset`) and use a `brightness` filter instead of an outer glow on hover.
- Outline and ghost buttons and inputs stay rounded. They are bordered wells, and a chamfer would cut their border.

### Shadows and glows
| Utility | Use |
|---|---|
| `shadow-e1` / `e2` / `e3` | Resting panels and inputs / menus, tooltips, HUD bar / dialogs, sheets, toasts. Each has a 1px top highlight |
| `shadow-glow` / `-volt` / `-danger` / `-gold` | Hover on unclipped brand / volt / destructive / elite elements |
| `shadow-glow-rank` | Rarity glow tinted by `--glow-c` |
| `drop-shadow-glow` | Glowing text and icons |

`HudPanel` drops its shadow with a `drop-shadow` filter, so the shadow follows the chamfer. A filtered ancestor turns off `backdrop-filter` in its children, so don't nest a glass panel inside a solid one.

## Components
### shadcn/ui primitives (`components/ui/*.tsx`, restyled for v2)
Sizes and paddings are unchanged from Phase 2, so pages keep their layout. Only the look changed.
- **Button**: `default` (brand), `volt`, `secondary` and `destructive` are chamfered keys: a top-to-bottom gradient, a 1px top highlight and a 2px darker underside (`--*-edge`). Hover brightens and lifts the key 1px; press sinks it 1px. The focus ring is inset. `outline` (a sunken well whose border lights on hover), `ghost` and `link` stay rounded. Sizes: `sm` 32 / `default` 40 / `lg` 48.
- **Badge**: chamfered chips. New rank variants: `bronze`, `silver`, `gold`, `elite`, `legend`. `outline` uses the HUD rim.
- **Tabs**: the list is a chamfered sunken rail. The active tab is a raised, chamfered `surface-3` cell with a glowing brand-bright rail along its bottom edge. The `line` variant keeps the underline.
- **Input**: a sunken well. The rim lights on hover and glows blue on focus.
- **Dialog / Sheet**: HUD-rim edge plus a thin brand-bright light line along the top edge.
- **Dropdown menu / Tooltip**: HUD-rim edge. The focused menu item gets a 2px brand rail on its left.
- **Toast** (sonner): a status rail down the left edge in the success / info / warning / error colour, like a HUD notification.

### v2 game primitives (`components/ui/`)
- **`HudPanel`**: the container. Props: `title` and `meta` (a header in `hud-label`), `tone` (rail colour: brand, volt, gold, elite, legend, danger or none), `feature` (the leading panel), `glass`, `chamfer` (default true), `pad`. Two background layers (rim and fill) carry the chamfer, so content is never clipped.
- **`GameButton`**: the main action. Props: `variant` (volt / brand / secondary / danger), `size` (md 44 / lg 56 / xl 64), `asChild` for router links. Condensed italic caps on a chamfered face over a 4px underside. A shine sweeps across on hover, and the face sinks on press. The focus outline sits 4px outside the shape. Disabled keys desaturate.
- **`Meter`**: `role="meter"`, with a `hud-label` and readout header over a chamfered track. Props: `tone` (brand / volt / chem (red → green) / gold / elite / legend), optional `segments` (HUD cells), `size` (sm / md). The fill is a `scaleX` spring.
- **`RankBadge`**: a faceted metal hexagon in the rank colour, with a specular top band and the level in the rank's ink, plus a label. `glow` adds a rank-coloured `drop-shadow`. It has `role="img"`, named like "Gold 3".
- **`StatReadout`**: a `hud-label` over a big condensed number. Optional `unit`, `delta` (a green + chip or a red − chip) and `tone`.

## Z-index
Use as `z-(--z-<name>)`: `base` 0 · `raised` 10 · `sticky` 20 · `nav` 30 · `overlay` 40 · `modal` 50 · `popover` 60 · `toast` 70 · `tooltip` 80.

## Motion (v2)
### Tokens
| Token | CSS | JS (`lib/motion.ts`) | Use |
|---|---|---|---|
| instant | `--dur-instant` 80ms | `duration.instant` | Press / lift of keys |
| fast | `--dur-fast` 150ms | `duration.fast` | Hover, menus, rail fade |
| base | `--dur-base` 250ms | `duration.base` | Enter/exit, dialogs |
| slow | `--dur-slow` 350ms | `duration.slow` | Sheets, menu tiles booting |
| slower | `--dur-slower` 600ms | `duration.slower` | Chemistry lines, showcases |
| count | `--dur-count` 800ms | `duration.count` | Number counters |
| sweep | `--dur-sweep` 1100ms | `duration.sweep` | Shine across a key or badge |

Easings (`ease-*` / `ease.*`): **glide** `(.16,1,.3,1)`, the default enter · **swift** `(.25,1,.5,1)` for hover and UI · **surge** `(.76,0,.24,1)` for big moves · **pop** `(.34,1.56,.64,1)` for overshoot · **kick** `(.2,1.3,.35,1)` (v2) for rails and tiles snapping in.

Springs (`spring.*`): **press** 400/30 · **flight** 260/26 (card → slot) · **soft** 170/24 (panels) · **thud** 520/18 (90+ reveal) · **snap** 600/38 (v2, tab rail and selection indicator) · **fill** 140/20 (v2, meters). Stagger: `tight` 0.04s, `base` 0.08s, `menu` 0.06s (v2).

### Signature animations
| Moment | What moves | Tool, timing |
|---|---|---|
| Key press | The `GameButton` face lifts 2px on hover and sinks 4px onto its edge on press. A shine sweeps across once | CSS transform, `instant` + `swift`; shine `sweep` + `glide` |
| Menu boot | Hub tiles and HUD panels rise 18px and fade in, one after another | Motion variants, `slow` + `glide`, `stagger.menu`; once per visit |
| Meter fill | The fill grows from the left to its value and settles with a hint of overshoot. It re-animates when the value changes | Motion `scaleX`, `spring.fill` |
| Rail snap | The active tab or nav rail slides to the new item | Motion `layoutId`, `spring.snap` |
| Rank up | In the builder and draft HUD (`SquadRank`): when a pick lifts the squad rank, the emblem pops (`pop`), its glow blooms, a shine sweeps across once (`data-shine-once`), the **rankUp** cue plays and a status line announces it. The OVR readout counts to each new value (`CountUp`, `count`). A first rank (first pick) doesn't fire | Motion + CSS, ~1.2s, never blocks input, so no Skip |
| Pack reveal, walkout | Floor light draws in, cards deal and flip lowest rated first; 86+ gold burst, 90+ walkout (elite beam, streaks, flag, nation) before the flip | GSAP, ~3s (+0.85s per walkout), Skip |
| Route change | Unchanged (`AnimatedOutlet`) | |

### Sound cues
A Web Audio synth in `features/sound/`: no files and no dependency. Sound is **muted by default**, with a toggle in the HUD bar (`SoundToggle`, kept in localStorage as `sds.sound`; DECISIONS 039, 049). Cues are data in `cues.ts` and quiet (master about −18 dB); UI cues stay under 150ms (tested):
- **tick** on hover or focus of a menu tile
- **press** (a low thump) on a GameButton
- **confirm** (two rising notes) on save or pick
- **back** (a falling note) on close
- **reveal** (a whoosh plus a chime that varies with rarity) on card flips
- **rank-up** fanfare (about 0.5s)
- **whistle** (two short trills) at kick-off, half time and full time in the match ticker, **goal** (a crowd swell under a rising fifth) on ticker goals

How to wire one: a `GameButton` click plays **press** on its own. Add `data-tick` to a tile for **tick**, `data-sound="back"` (or any cue name) to a clickable for that cue, `data-sound="none"` to silence one. Outcome cues (confirm, reveal, rank up) call `playCue()` where the outcome happens; Skip on a pack reveal stays silent.

Under `prefers-reduced-motion` there is no sound unless the user turned it on (and it is off until they do).

### Rules
- Animate only `transform`, `opacity` and `filter`. Add `will-change` only while animating. Colour and shadow changes snap.
- `prefers-reduced-motion`: one `<MotionConfig reducedMotion="user">` at the root makes Motion skip transforms, so meters jump to their value and tiles only fade. In CSS, keys don't lift or sink (`motion-reduce:`), `.hud-shine` and idle pulses stop, spinners keep turning, and tw-animate-css enter/exit animations become plain fades (pinned in `tokens.css`). Cards: no tilt, no holo movement, and reveals appear face up. Read the setting with `useReducedMotionConfig()`, and start `initial` values in place when reduced.
- Every long sequence has a **Skip**. Pause off-screen effects. Touch: no pointer tilt. Budget: 60fps on a mid-range Android, with at most about 2 full-holo cards animating.

## States
Every data view has loading (skeleton shimmer), empty (glyph + CTA) and error (retry) states, via `components/feedback` (`StatusView`, `ApiErrorView`, `PageFallback`). Skeletons mirror the real layout. Lottie is still planned (DECISIONS 038).

## Accessibility
- Keyboard: the picker and pitch are keyboard-operable.
- Focus: rings are visible, in brand-bright (`ring-ring/60`). They are inset on chamfered controls; `GameButton` draws a 2px outline 4px outside its shape.
- Contrast: all text meets AA. `fg`, `dim`, `brand-bright`, `volt`, and the status, chemistry and rank colours pass on every surface (see the live table on `/dev/design`). `faint` is for disabled or large text only.
- Roles: `Meter` has `role="meter"` with its label as the name, and `RankBadge` has `role="img"`.
- Never rely on colour alone: ranks carry a name or number, and chemistry carries a count.
- Label in name (WCAG 2.5.3): a control's accessible name starts with its visible text (`Pick GK, Goalkeeper`). Prefer naming from content plus `sr-only` context over an `aria-label` that rewords it.
- Horizontal scrollers that hold no focusable content get `tabIndex={0}`, a name and a focus ring.
- QA bar (Motion + feel pass, 2026-12-07): axe-core clean on every app screen at 1440 and 390, Lighthouse accessibility 100.

## References
What was taken from each source. Nothing was copied: no assets, art, logos or code. The mood-board images live in `reference images/` (gitignored).

**Local mood board**
| Ref | Taken for v2 |
|---|---|
| R1: red/volt shooter landing | Condensed italic caps as the display voice (→ Barlow Condensed, `display-game`); one acid CTA key; the HUD stat stack, a small label over a big number (→ `StatReadout`); the event/prize mini-panels with thin rims (→ `HudPanel`) |
| R2: maroon game dashboard | A screen built from panels on a dark stage; the "Your statistic" block with three small stats (→ side panel pattern); icon-rail navigation (→ bottom tabs) |
| R3: pastel light dashboard | Only the idea of compact stat tiles, from its activity cards. Light theme and 3D mascots rejected |
| R4: navy gamestore | Closest base: blue-black panels; left nav with a highlighted pill; a lifted centre card with dimmed neighbours (→ the menu hub hero tile with a card fan); the download progress bar (→ `Meter`) |
| R7: purple store | Icon chips on section heads (→ tile icon wells); the "Pick a spending tier" blocks (→ big readout tiles); the discount badge shape. Purple rejected |
| Auth A1 (blue split sign-up) | Step cards for multi-step flows; a strong blue CTA. For the auth item |
| Auth A2 (dark split, glowing art) | A dark form beside art, a white primary on black. For the auth item |
| Auth A3 (light 3D shapes) | Only the split layout. Light theme rejected |
| C1: card-art grid | The rarity families (bronze, silver, gold, holo cyan, black-gold) → the colour logic of the rank scale. Colours only |
| C2: character cards | The coloured edge rail on each card (→ the `HudPanel` tone rail); a big condensed name over art; a raised selected card with a rim glow (→ `HudPanel feature`) |

**Inspo archive** (`recommend`; `search_screens` for game lobbies, HUD and futurist dashboards; `find_components` for stats; `compare`; `get_design_system` on the three closest). The archive has few game UIs, so these shaped type and colour more than layout:
- **ploy.ai**: FK Screamer at 144px with 0.86 line-height over a dark image, small Geist body. The basis for a condensed display face with tight leading (`text-menu`, 0.86) and a plain sans for reading.
- **xbox.com**: a charcoal stage, a lime `#7dc40e` key, radii of 0 or pill, tight caps labels. Confirms one acid key on dark as the gaming CTA, and sharper radii.
- **nopan.com**: a cobalt `#237bf6` glow on an obsidian stage, isometric cards lit from above. The basis for blue rims lit from above (`--hud-edge`) and glow on the subject only.
- Also compared: agentcard.sh (electric cobalt and pixel caps; too brutal), codepen.io and astro.build (dark panels with header strips), lusion.co (stat blocks). Not used directly.
