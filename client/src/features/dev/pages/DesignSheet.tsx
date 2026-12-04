import { Link } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BRAND, CHEMISTRY, PITCH, STATUS, SURFACES, TEXT, TIERS } from "../designTokens";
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
    <div className="min-h-svh bg-bg bg-floodlight bg-no-repeat font-ui text-body text-fg [color-scheme:dark]">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-14 pb-24">
        <header className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-h1 text-fg">Design tokens</h1>
            <p className="mt-3 max-w-xl text-dim">
              Squad Draft Studio, stadium at night: blue-tinted blacks, floodlit edges, electric
              blue for the brand and volt for the one thing to press. Source:{" "}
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
            description="Outfit for words, Kodchasan for numbers. Ratings and stats use tabular figures."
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
            id="primitives"
            title="Primitives"
            description="shadcn/ui (Radix), themed from the tokens. components/ui/*"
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
