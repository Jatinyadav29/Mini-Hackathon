import { cn } from "@/lib/utils";
import { TYPE_SCALE } from "../designTokens";

/** Every step of the type scale with its spec. */
const TypeScale = () => (
  <div className="divide-y divide-line overflow-hidden rounded-panel bg-surface ring-1 ring-line">
    {TYPE_SCALE.map(({ utility, font, sample, spec }) => (
      <div key={utility} className="grid items-baseline gap-2 px-5 py-4 md:grid-cols-[180px_1fr]">
        <div>
          <p className="text-small font-semibold text-fg">
            <code>{utility}</code>
          </p>
          <p className="text-caption text-dim">{spec}</p>
        </div>
        <p
          className={cn(
            font,
            utility,
            "min-w-0 text-fg",
            utility === "text-micro" && "text-dim uppercase",
            (utility === "text-stat" || utility.startsWith("text-readout")) && "nums-tabular",
          )}
        >
          {sample}
        </p>
      </div>
    ))}
  </div>
);

export default TypeScale;
