import PlayerCard from "@/components/cards/PlayerCard";
import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import { SHOWCASE_PLAYERS } from "../showcase";
import SectionHeading from "./SectionHeading";

/**
 * All ten card designs, one fictional player each. A snap-scrolling row on small screens, a
 * 5 × 2 grid from `lg`. Idle loops are off (ten animated cards would blow the budget); hovering
 * still tilts them on a mouse.
 */
export default function CardShowcase() {
  return (
    <section
      aria-labelledby="cards-title"
      className="relative mt-(--space-section) py-(--space-section)"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-sunken" />
      <div className="mx-auto max-w-page px-(--space-gutter)">
        <SectionHeading id="cards-title" eyebrow="The cards" title="Ten designs. All original.">
          Every tier gets its own frame, material and reveal, from brushed bronze to black glass.
          Hover one to catch the light.
        </SectionHeading>
      </div>

      {/* Below lg it's a horizontal scroller: focusable so the arrow keys can scroll it. */}
      <ul
        tabIndex={0}
        aria-label="Card designs"
        className="mx-auto mt-12 flex max-w-page snap-x snap-mandatory [scrollbar-width:thin] gap-6 overflow-x-auto px-(--space-gutter) pt-2 pb-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset lg:grid lg:grid-cols-5 lg:gap-x-6 lg:gap-y-10 lg:overflow-visible"
      >
        {SHOWCASE_PLAYERS.map((player) => (
          <li
            key={player.id}
            data-reveal
            className="flex shrink-0 snap-center flex-col items-center gap-3 text-center"
          >
            <PlayerCard player={player} size="md" ambient={false} />
            <div>
              <p className="text-small font-semibold text-fg">
                {CARD_VARIANTS[player.cardVariant].label}
              </p>
              <p className="max-w-[12rem] text-caption text-dim">{player.blurb}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
