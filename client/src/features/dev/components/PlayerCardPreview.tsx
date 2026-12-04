import PlayerCard from "@/components/cards/PlayerCard";
import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import type { CardSize } from "@/components/cards/cardVariants";
import type { CardVariant } from "@/types";
import { SAMPLE_PLAYERS } from "../samplePlayers";
import RevealDemo from "./RevealDemo";

const SIZES: CardSize[] = ["mini", "sm", "md", "lg"];
/** Variants with their materials built so far (CARD_DESIGNS.md build order). */
const BUILT: CardVariant[] = ["forged", "chrome", "crown", "prism", "obsidian"];
const [star, ...rest] = SAMPLE_PLAYERS;

/**
 * PlayerCard base, until the /dev/cards playground exists: sizes, auto-resolved
 * tiers, every variant's colours and the states. Hover a card to tilt it.
 */
const PlayerCardPreview = () => (
  <div className="space-y-10">
    <div>
      <h3 className="mb-4 text-title text-fg">Sizes</h3>
      <div className="flex flex-wrap items-end gap-6">
        {SIZES.map((size) => (
          <figure key={size} className="space-y-2">
            <PlayerCard player={star} size={size} />
            <figcaption className="text-caption text-dim">
              <code className="text-fg">{size}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>

    <div>
      <h3 className="mb-4 text-title text-fg">Auto-resolved from rating</h3>
      <div className="flex flex-wrap gap-5">
        {SAMPLE_PLAYERS.map((p) => (
          <PlayerCard key={p.id} player={p} size="sm" />
        ))}
      </div>
    </div>

    {BUILT.map((v) => (
      <div key={v} data-preview={v}>
        <h3 className="mb-4 text-title text-fg">{CARD_VARIANTS[v].label}</h3>
        <div className="flex flex-wrap items-end gap-6">
          {SIZES.map((size) => (
            <PlayerCard key={size} player={rest[0]} variant={v} size={size} />
          ))}
          <PlayerCard player={rest[0]} variant={v} size="sm" selected />
          <RevealDemo player={rest[0]} variant={v} />
        </div>
      </div>
    ))}

    <div>
      <h3 className="mb-4 text-title text-fg">
        Every variant (materials so far: Forged, Chrome, Crown, Prism, Obsidian)
      </h3>
      <div className="flex flex-wrap gap-5">
        {(Object.keys(CARD_VARIANTS) as CardVariant[]).map((v) => (
          <figure key={v} className="space-y-2">
            <PlayerCard player={rest[0]} variant={v} size="sm" />
            <figcaption className="text-caption text-dim">{CARD_VARIANTS[v].label}</figcaption>
          </figure>
        ))}
      </div>
    </div>

    <div>
      <h3 className="mb-4 text-title text-fg">States</h3>
      <div className="flex flex-wrap items-end gap-6">
        {[
          { label: "selected", el: <PlayerCard player={star} size="sm" selected /> },
          { label: "faceDown", el: <PlayerCard player={star} size="sm" faceDown /> },
          {
            label: "interactive={false}",
            el: <PlayerCard player={star} size="sm" interactive={false} />,
          },
          {
            label: "mini row (pitch)",
            el: (
              <div className="flex gap-2 rounded-panel bg-pitch p-3">
                {SAMPLE_PLAYERS.slice(0, 4).map((p) => (
                  <PlayerCard key={p.id} player={p} size="mini" />
                ))}
              </div>
            ),
          },
        ].map(({ label, el }) => (
          <figure key={label} className="space-y-2">
            {el}
            <figcaption className="text-caption text-dim">
              <code className="text-fg">{label}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  </div>
);

export default PlayerCardPreview;
