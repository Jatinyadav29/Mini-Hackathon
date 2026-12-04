import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ToggleChipProps = { pressed: boolean; onToggle: () => void; children: ReactNode };

/** A pill that toggles one playground option (aria-pressed). */
const ToggleChip = ({ pressed, onToggle, children }: ToggleChipProps) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onToggle}
    className={cn(
      "rounded-control px-3 py-1.5 text-small ring-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
      pressed
        ? "bg-brand text-brand-fg ring-brand"
        : "bg-surface text-dim ring-line hover:bg-surface-2 hover:text-fg",
    )}
  >
    {children}
  </button>
);

export default ToggleChip;
