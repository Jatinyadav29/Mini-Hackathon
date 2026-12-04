import type { ColorToken } from "../designTokens";
import { useTokenValues } from "../hooks/useTokenValues";
import ColorSwatch from "./ColorSwatch";

type SwatchGridProps = { label: string; tokens: ColorToken[] };

/** A labelled row of colour swatches. */
const SwatchGrid = ({ label, tokens }: SwatchGridProps) => {
  const values = useTokenValues(tokens.map((t) => t.name));
  return (
    <div className="mb-8">
      <h3 className="mb-3 text-title text-fg">{label}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tokens.map((token) => (
          <ColorSwatch key={token.name} {...token} value={values[token.name]} />
        ))}
      </div>
    </div>
  );
};

export default SwatchGrid;
