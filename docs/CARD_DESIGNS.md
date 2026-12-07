# Card Designs

Multiple **original** player-card designs, not one. Each design is a *variant* with its own frame shape, material, and motion. All variants share the same anatomy and props, so swapping a design is just a different `variant`.

> FC-inspired, never FC-copied: no EA logos, fonts, or exact frame art. No code copied from GPL projects. Write our own CSS.

## Shared anatomy
```
┌──────────────┐  frame (clip-path shape per variant)
│ 91        🇫🇷 │  rating (Kodchasan) · position · nation flag
│ ST            │
│   [cutout]    │  player image (Cloudinary, transparent PNG)
│  K. MBAPPÉ    │  name (Outfit, uppercase, tracking)
│ PAC 97 SHO 90 │  6 stats, 2 rows (hidden on `mini`)
│ PAS 80 DRI 92 │
│ DEF 36 PHY 78 │
└──────────────┘
  + .shine layer (material effect)  + .glare layer (follows pointer)
```

## Component contract
```tsx
<PlayerCard
  player={player}
  variant?: CardVariant      // auto-resolved if omitted
  size?: 'mini' | 'sm' | 'md' | 'lg'   // mini = pitch chip, lg = showcase/detail
  fluid?: boolean            // fill the nearest @container's width (pitch slots), layout stays the size's
  interactive?: boolean      // tilt + glare (auto-off on touch & reduced motion)
  faceDown?: boolean         // for draft reveal
  selected?: boolean
  layoutId?: string          // for card→slot flight
/>
```
- The root element gets `data-variant="prism"` and CSS vars `--mx --my` (pointer %, 0–100), `--rx --ry` (tilt deg), `--hyp` (distance from center, 0–1). One `usePointerTilt()` hook writes them via `requestAnimationFrame`, eased back with a Motion spring on leave.
- Each variant = one CSS file `client/src/styles/cards/<variant>.css` scoped by `[data-variant="<variant>"]`, plus an entry in `cardVariants.ts` (label, shape, text colors, which layers it uses).
- Sizes: `mini` 64×88, `sm` 120×168, `md` 180×252, `lg` 300×420 (ratio 5:7).

## Auto-resolution (`resolveVariant(player)`)
First match wins:
1. `player.cardVariant` (explicitly set in DB): icon, hero, nation, neon, frost…
2. rating ≥ 90 → `obsidian`
3. rating 86–89 → `prism`
4. rating 75–85 → `crown`
5. rating 65–74 → `chrome`
6. else → `forged`

The user can also pick a **card theme** for the whole squad view (e.g. all `nation`), stored per squad.

---

## Themed variant rules (UI v2)
Problem: the five themed variants only appear when `player.cardVariant` is set, and nothing sets it. v2 makes them reachable in three ways (the 2.5 "Themed cards" item builds this; check which fields the seed actually stores, e.g. age/potential, and add what's missing via the seed's mapping):
1. **Data rules at seed time** (stored in `cardVariant`/`tags`, so the server stays the source of truth):
   - `marble` (Icon): veterans, e.g. age ≥ 33 and rating ≥ 85, or a curated list of legends
   - `frost` (Future Star): age ≤ 21 and potential − rating ≥ 8
   - Leave everyone else unset so the rating tiers still apply.
2. **Rotating events** (computed, not stored): `neon` "In-Form" = a small deterministic set of players per ISO week (seeded by the week number), exposed as a tag on `/players` responses.
3. **Per-squad choices:**
   - `Squad.cardTheme`: `auto` (default, the rules above) | `nation` | `neon` | `frost` | … The whole squad view renders with it. Picker in the builder and viewer.
   - Captain: one slot can be captain, and that card renders as `halftone` (stored on the squad).
Resolution order becomes: squad captain → squad theme (if not `auto`) → `player.cardVariant` → weekly in-form → rating tiers.

**Built (2026-12-07):** `resolveVariant(player, { theme, captain })` in `cardVariants.ts`. Seed: `cardRules.ts` (Icon also needs nothing curated: the age/rating rule already catches Messi, Ronaldo, Modrić, Benzema, Lewandowski, Neuer, Kroos…; Future Star also takes potential ≥ 90 so Pedri, Musiala, Wirtz, Gavi qualify: 12 Icons + 26 Future Stars in the top 1200). In-Form: `server/src/modules/players/inForm.ts`, ~1 in 40 players per ISO week, tag `in-form`. Squad themes are every variant except `halftone` (kept for the captain). Draft-mode squads take the draft's captain.

## The variants

### 1. Forged (bronze, OVR < 65)
- **Look:** brushed bronze, warm and matte, darker bottom.
- **Shape:** classic rounded shield, notched top corners.
- **Technique:** `repeating-linear-gradient` (1px lines, very low alpha) over a bronze `linear-gradient`; slight `filter: contrast(1.05)`.
- **Motion:** soft glare only.

### 2. Chrome (silver, 65–74)
- **Look:** polished silver with a cool blue tint.
- **Shape:** same shield, thinner border.
- **Technique:** `conic-gradient` metal from `--mx`/`--my`, so the reflection rotates as you tilt.
- **Motion:** a light streak sweeps across on hover (translateX on a skewed gradient bar).

### 3. Crown (gold, 75–85)
- **Look:** rich gold, embossed inner frame line, subtle crown/laurel pattern watermark (our own SVG).
- **Shape:** shield with a pointed bottom.
- **Technique:** layered golds + `inset` box-shadow bevel + SVG pattern at 6% opacity.
- **Motion:** diagonal light streak + glare.

### 4. Prism (rare holo, 86–89)
- **Look:** gold base with a rainbow holographic foil that shifts with the angle.
- **Shape:** shield.
- **Technique:** `.shine` = a static layer masked to the art area (`mask-image`) and blended with `overlay`; inside it an oversized repeating rainbow `linear-gradient` moves against `--px/--py` by transform. Strength follows `--hyp` through opacity. (Built with `overlay`, not `color-dodge`: dodge clips a light gold base to white. See DECISIONS 028.)
- **Motion:** full tilt, glare, holo shift. On touch, a slow auto-shimmer.

### 5. Obsidian (elite, 90+)
- **Look:** black volcanic glass, thin gold hairlines, faint ember particles drifting up.
- **Shape:** sharper, angular shield (hexagonal top).
- **Technique:** dark radial gradient + noise (SVG `feTurbulence` data-URI) + gold `border-image`; embers = 6–10 absolutely positioned dots animated with transform/opacity.
- **Motion:** embers loop, a gold rim light follows the pointer, a heavy "thud" scale on reveal.

### 6. Neon (in-form / special event)
- **Look:** near-black card with an animated glowing gradient border (cyan → magenta), synthwave grid floor behind the player.
- **Shape:** rounded rectangle (deliberately different silhouette).
- **Technique:** an oversized `conic-gradient` square under the face, *rotated* by transform (built this way instead of animating `@property --angle`, which repaints every frame); perspective grid via `linear-gradient` lines with `transform: rotateX(60deg)`; `drop-shadow` glow on text.
- **Motion:** border spins, grid scrolls slowly, flicker on reveal.

### 7. Marble (icons / legends)
- **Look:** white-cream marble with gold leaf veins, serif-ish rating badge, museum-plaque feel.
- **Shape:** arched top (like a monument).
- **Technique:** SVG `feTurbulence` + `feColorMatrix` marble texture, gold veins via a second turbulence layer with `mix-blend-mode: multiply`; dark text for contrast.
- **Motion:** gold leaf glints at a few hot spots near the pointer.

### 8. Frost (future stars / young talents)
- **Look:** icy glassmorphism, pale blue, crystalline sparkle.
- **Shape:** rounded shield with a beveled glass edge.
- **Technique:** a blurred copy of the player image (`.card-echo`, a static `filter: blur()`, masked off above the name; built without `backdrop-filter`, which re-blurs every frame), white inner border, sparkle = tiny star SVGs scaled in/out.
- **Motion:** sparkles twinkle, the glass edge catches light with tilt.

### 9. Nation (World Cup themed)
- **Look:** colours pulled from the player's nation (2–3 colours from a `nationPalette` map), big faded nation code in the background, stripe pattern.
- **Shape:** classic shield.
- **Technique:** CSS vars `--n1 --n2 --n3` set inline from the palette; diagonal stripes via `repeating-linear-gradient`.
- **Motion:** a waving flag on hover: the stripe banner is cut into slices that bob out of phase (transform only; `clip-path`/SVG displacement would repaint). Palette and ink: `nationPalette.ts`.

### 10. Halftone (hero / captain)
- **Look:** comic-book pop art: halftone dots, thick ink outline, bold offset shadow, "speed lines" behind the player.
- **Shape:** slightly skewed card (`transform: skew(-3deg)` on the frame, the content counter-skewed).
- **Technique:** `radial-gradient` dot pattern, `repeating-conic-gradient` speed lines, hard `box-shadow: 6px 6px 0 #000`.
- **Motion:** pop/scale with overshoot on reveal, speed lines rotate slowly.

---

## Card motion catalogue
| Moment | Effect |
|---|---|
| Hover (desktop) | tilt ≤ 12°, glare follows pointer, scale 1.04 |
| Pick from picker | `layoutId` flight to pitch slot; others fade out and drop |
| Draft reveal | 5 face-down cards deal in (GSAP stagger), flip one by one (`rotateY` 180° with backface hidden); 86+ gets a light burst behind it, 90+ a short "walkout" (screen dims, beam of light, nation flag, then card) |
| Remove from slot | card shrinks + fades, slot plus-icon pops in |
| Squad complete | shine sweeps across all 11 cards in sequence + confetti |
| Showcase (detail drawer) | `lg` card + stat radar chart, idle slow float |

## Build order
1. `PlayerCard` base + anatomy + sizes + `usePointerTilt` (no variants yet). ✅ Base gives every variant its tier colours from tokens; materials and shapes come with each variant.
2. Forged, Chrome, Crown (cheap and shared). ✅ Shapes live in `styles/cards/shapes.css` (`data-shape`), reused by later variants.
3. Prism + Obsidian (the showpieces). ✅ Shapes `shield` and `angular` are written in em on the 10×14em card; idle loops hang off `data-ambient` (on screen, motion allowed, not `mini`).
4. Neon, Marble, Frost, Nation, Halftone. ✅ New shapes `arched` (clipped), `rounded` (border-radius frame) and `skewed` (skewed frame layer, straight content); shared optional layers `backdrop`, `sparkles`, `echo`, `watermark`; reveals `thud | pop | flicker` (`useRevealMotion`).
5. `/dev/cards` playground route (dev-only): every variant × size, toggle tilt / reduced motion / face-down. Used for visual QA and contrast checks. ✅ Also selected, player and background; state in the query string (`?v=prism,neon&s=md&rm=on&down=1`).
