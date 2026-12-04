import { FORMATIONS, type Formation } from "@/lib/formation";
import { cn } from "@/lib/utils";

interface FormationPickerProps {
  value: Formation;
  onChange: (formation: Formation) => void;
}

/** One button per formation. Switching keeps every pick (see `remapPicks`). */
export default function FormationPicker({ value, onChange }: FormationPickerProps) {
  return (
    <div role="group" aria-label="Formation" className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-['Kodchasan'] text-xs font-semibold tracking-wider text-blue-500 uppercase">
        Formation
      </span>
      {FORMATIONS.map((formation) => {
        const selected = formation === value;
        return (
          <button
            key={formation}
            type="button"
            aria-pressed={selected}
            onClick={() => !selected && onChange(formation)}
            className={cn(
              "cursor-pointer rounded-xl border px-3 py-1.5 font-['Kodchasan'] text-xs font-bold transition-transform active:scale-95 sm:text-sm",
              selected
                ? "border-blue-500 bg-blue-600 text-white"
                : "border-slate-800 bg-slate-900 text-zinc-300 hover:border-blue-500/60 hover:text-white",
            )}
          >
            {formation}
          </button>
        );
      })}
    </div>
  );
}
