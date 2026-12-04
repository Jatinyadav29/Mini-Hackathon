import PlayerCard from "@/components/cards/PlayerCard";
import type { PlaygroundState } from "../playgroundParams";
import { SAMPLE_NATIONS } from "../samplePlayers";

/** Nation cards across several palettes, at the smallest selected size above mini. */
const NationRow = ({ state }: { state: PlaygroundState }) => {
  const size = state.sizes.find((s) => s !== "mini") ?? "mini";
  return (
    <section data-preview="nations" aria-labelledby="nation-palettes">
      <h2 id="nation-palettes" className="mb-4 text-title text-fg">
        Nation palettes
      </h2>
      <div className="flex flex-wrap items-end gap-5">
        {SAMPLE_NATIONS.map((p) => (
          <figure key={p.id} className="space-y-2">
            <PlayerCard
              player={p}
              variant="nation"
              size={size}
              interactive={state.tilt}
              faceDown={state.faceDown}
              selected={state.selected}
            />
            <figcaption className="text-caption text-dim">{p.nation}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export default NationRow;
