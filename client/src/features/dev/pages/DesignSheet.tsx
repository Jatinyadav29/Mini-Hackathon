import { Link } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BRAND, CHEMISTRY, PITCH, RANKS, STATUS, SURFACES, TEXT, TIERS } from "../designTokens";
import BottomTabsDemo from "../components/BottomTabsDemo";
import HudBarDemo from "../components/HudBarDemo";
import HudShowcase from "../components/HudShowcase";
import MenuHubDemo from "../components/MenuHubDemo";
import SidePanelDemo from "../components/SidePanelDemo";
import ContrastTable from "../components/ContrastTable";
import LayoutTokens from "../components/LayoutTokens";
import MotionTokens from "../components/MotionTokens";
import PrimitivesShowcase from "../components/PrimitivesShowcase";
import Section from "../components/Section";
import ShapeTokens from "../components/ShapeTokens";
import SwatchGrid from "../components/SwatchGrid";
import TierSwatch from "../components/TierSwatch";
import TypeScale from "../components/TypeScale";

const INDEX = [
  ["colour", "Colour"],
  ["tiers", "Card tiers"],
  ["type", "Type"],
  ["shape", "Radii and shadows"],
  ["motion", "Motion"],
  ["layout", "Layout"],
  ["contrast", "Contrast"],
  ["hud", "HUD"],
  ["layouts", "Layouts"],
  ["primitives", "Primitives"],
  ["cards", "Player card"],
] as const;

/**
 * /dev/design: every design token and shadcn/ui primitive in its themed state.
 * Dev only: the route is only registered when import.meta.env.DEV is true,
 * so this file never ends up in a production build.
 */
const DesignSheet = () => (
  <TooltipProvider delayDuration={150}>
    <div className="min-h-svh bg-stage font-ui text-body text-fg [color-scheme:dark]">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-14 pb-24">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="hud-label text-volt">Design system v2</p>
            <h1 className="mt-3 display-game text-menu text-fg">Matchday menu</h1>
            <p className="mt-4 max-w-xl text-dim">
              A game menu, not a website: chamfered HUD panels with lit rims, pressable game keys,
              meters and rank colours, on the stadium-at-night base. Source:{" "}
              <code>styles/tokens.css</code> and <code>docs/DESIGN.md</code>.
            </p>
          </div>
          <nav aria-label="Sections" className="flex flex-wrap gap-1.5">
            {INDEX.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="rounded-control bg-surface px-3 py-1.5 text-small text-dim ring-1 ring-line hover:bg-surface-2 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {label}
              </a>
            ))}
          </nav>
        </header>

        <div className="space-y-14">
          <Section
            id="colour"
            title="Colour"
            description="Five background layers, told apart by lightness. Hairlines only where layers touch."
          >
            <SwatchGrid label="Surfaces" tokens={SURFACES} />
            <SwatchGrid label="Text and lines" tokens={TEXT} />
            <SwatchGrid label="Brand and accent" tokens={BRAND} />
            <SwatchGrid label="Rank and rarity" tokens={RANKS} />
            <SwatchGrid label="Status" tokens={STATUS} />
            <SwatchGrid label="Chemistry" tokens={CHEMISTRY} />
            <SwatchGrid label="Pitch" tokens={PITCH} />
          </Section>

          <Section
            id="tiers"
            title="Card tiers"
            description="Base, highlight and ink per variant. Colour only; frames and materials arrive with PlayerCard."
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {TIERS.map((tier) => (
                <TierSwatch key={tier.id} {...tier} />
              ))}
            </div>
          </Section>

          <Section
            id="type"
            title="Type"
            description="Barlow Condensed for menu titles, game keys, HUD labels and readouts. Outfit for words. Kodchasan stays on the cards. Numbers that change use tabular figures."
          >
            <TypeScale />
          </Section>

          <Section id="shape" title="Radii and shadows">
            <ShapeTokens />
          </Section>

          <Section
            id="motion"
            title="Motion"
            description="Transform, opacity and filter only. With reduced motion on, nothing slides; fades stay."
          >
            <MotionTokens />
          </Section>

          <Section id="layout" title="Layout">
            <LayoutTokens />
          </Section>

          <Section
            id="contrast"
            title="Contrast"
            description="Measured live from the tokens. Body text needs AA (4.5:1). --faint is for disabled text and large labels only."
          >
            <ContrastTable />
          </Section>

          <Section
            id="hud"
            title="HUD components"
            description="The v2 game primitives in components/ui: GameButton, HudPanel, Meter, RankBadge, StatReadout."
          >
            <HudShowcase />
          </Section>

          <Section
            id="layouts"
            title="Layout patterns"
            description="How screens are put together in v2: HUD bar, menu hub, side panel, mobile bottom tabs. Demos only; pages adopt them in their own Phase 2.5 items."
          >
            <div className="space-y-5">
              <HudBarDemo />
              <MenuHubDemo />
              <div className="grid items-start gap-5 md:grid-cols-2">
                <SidePanelDemo />
                <BottomTabsDemo />
              </div>
            </div>
          </Section>

          <Section
            id="primitives"
            title="Primitives"
            description="shadcn/ui (Radix), restyled for v2: keyed buttons, lit rims, rails on active tabs and menu items. components/ui/*"
          >
            <PrimitivesShowcase />
          </Section>

          <Section
            id="cards"
            title="Player card"
            description="Every variant, size and state lives in its own playground."
          >
            <Link
              to="/dev/cards"
              className="inline-block rounded-control bg-surface px-4 py-2 text-small text-fg ring-1 ring-line hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Open the card playground →
            </Link>
          </Section>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </div>
  </TooltipProvider>
);

export default DesignSheet;
