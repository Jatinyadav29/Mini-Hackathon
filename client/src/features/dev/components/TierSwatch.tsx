type TierSwatchProps = { id: string; label: string; range: string };

/**
 * A card-tier colour set (base, highlight, ink) on a 5:7 chip. Not a card
 * design: frames and materials come with the PlayerCard variants.
 */
const TierSwatch = ({ id, label, range }: TierSwatchProps) => (
  <figure className="space-y-2">
    <div
      className="relative flex aspect-5/7 flex-col justify-between overflow-hidden rounded-panel p-3 shadow-[inset_0_1px_0_rgb(255_255_255/0.35),var(--shadow-e2)] ring-1 ring-line"
      style={{
        backgroundImage: `linear-gradient(160deg, var(--tier-${id}-hi) -20%, var(--tier-${id}) 55%)`,
        color: `var(--tier-${id}-ink)`,
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(115deg, transparent 35%, rgb(255 255 255 / 0.22) 48%, transparent 60%)",
        }}
      />
      <span className="relative font-num text-rating">88</span>
      <span className="relative font-ui text-micro uppercase">{label}</span>
    </div>
    <figcaption>
      <p className="text-small font-semibold text-fg">{label}</p>
      <p className="text-caption text-dim">
        {range} · <code>--tier-{id}</code>
      </p>
    </figcaption>
  </figure>
);

export default TierSwatch;
