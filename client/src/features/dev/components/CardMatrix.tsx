import PlayerCard from "@/components/cards/PlayerCard";
import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import type { Player } from "@/types";
import type { PlaygroundState } from "../playgroundParams";

type Props = { player: Player; state: PlaygroundState };

/** One row per variant, one card per size, all sharing the playground's state. */
const CardMatrix = ({ player, state }: Props) => (
  <div className="space-y-10">
    {state.variants.map((v) => (
      <section key={v} data-preview={v} aria-labelledby={`variant-${v}`}>
        <h2 id={`variant-${v}`} className="mb-4 text-title text-fg">
          {CARD_VARIANTS[v].label}{" "}
          <span className="text-caption text-faint">
            {v} · {CARD_VARIANTS[v].shape}
            {CARD_VARIANTS[v].reveal ? ` · reveal: ${CARD_VARIANTS[v].reveal}` : ""}
          </span>
        </h2>
        <div className="flex flex-wrap items-end gap-6">
          {state.sizes.map((size) => (
            <figure key={size} className="space-y-2">
              <PlayerCard
                player={player}
                variant={v}
                size={size}
                interactive={state.tilt}
                faceDown={state.faceDown}
                selected={state.selected}
              />
              <figcaption className="text-caption text-dim">
                <code>{size}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    ))}
  </div>
);

export default CardMatrix;
