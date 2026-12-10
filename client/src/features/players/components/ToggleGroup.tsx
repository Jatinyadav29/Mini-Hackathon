import { cn } from "@/lib/utils";

interface ToggleGroupProps<T extends string | number> {
  label: string;
  value: T;
  /** A disabled option can't be pressed (`title` says why, if given). */
  options: readonly { value: T; label: string; disabled?: boolean; title?: string }[];
  onChange: (value: T) => void;
}

/**
 * A row of pressed/unpressed buttons for one single-choice filter, as a HUD rail: a chamfered
 * sunken track, the pressed cell raised with a brand rail along its bottom edge.
 */
export default function ToggleGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: ToggleGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="relative isolate flex p-0.5">
      <span aria-hidden className="absolute inset-0 -z-20 bg-sunken [--cut:8px] chamfer" />
      {options.map((option) => {
        const pressed = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            disabled={option.disabled}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative isolate flex-1 cursor-pointer px-2.5 py-1.5 font-display text-[0.9375rem] leading-5 font-bold tracking-wide whitespace-nowrap uppercase outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
              pressed ? "text-fg" : "text-dim hover:text-fg",
              "disabled:cursor-not-allowed disabled:text-faint disabled:hover:text-faint",
            )}
          >
            {pressed && (
              <span
                aria-hidden
                className="absolute inset-0 -z-10 bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:6px] chamfer"
              >
                <span className="absolute inset-x-2 bottom-0 h-0.5 bg-brand-bright shadow-[0_0_8px_var(--brand-bright)]" />
              </span>
            )}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
