import { cn } from "@/lib/utils";

interface ToggleGroupProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A row of pressed/unpressed buttons for one single-choice filter. */
export default function ToggleGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex rounded-control bg-sunken p-0.5 shadow-e1">
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex-1 cursor-pointer rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1.5 font-num text-caption font-bold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/60",
              pressed ? "bg-brand text-brand-fg shadow-e1" : "text-dim hover:text-fg",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
