import type { ColorToken } from "../designTokens";

type ColorSwatchProps = ColorToken & { value: string };

/** A colour token: the chip, its utility and the resolved value. */
// Checkerboard behind translucent tokens so their alpha reads as alpha.
const CHECKER = {
  backgroundImage: "repeating-conic-gradient(var(--surface-3) 0 25%, var(--bg) 0 50%)",
  backgroundSize: "16px 16px",
};

const ColorSwatch = ({ name, utility, note, translucent, value }: ColorSwatchProps) => (
  <figure className="overflow-hidden rounded-panel bg-surface shadow-e1 ring-1 ring-line">
    <div className="h-16 border-b border-line" style={translucent ? CHECKER : undefined}>
      <div className="size-full" style={{ backgroundColor: `var(--${name})` }} />
    </div>
    <figcaption className="space-y-0.5 px-3 py-2.5">
      <p className="text-small font-semibold text-fg">--{name}</p>
      <p className="text-caption text-dim">
        <code>{utility}</code>
        {note && <> · {note}</>}
      </p>
      <p className="text-caption text-dim nums-tabular">{value}</p>
    </figcaption>
  </figure>
);

export default ColorSwatch;
