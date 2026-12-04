import { ChevronDown } from "lucide-react";

interface FilterSelectProps {
  label: string;
  /** `""` means any. */
  value: string;
  anyLabel: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** A native select (keyboard, screen readers and mobile pickers for free), styled like `Input`. */
export default function FilterSelect({
  label,
  value,
  anyLabel,
  options,
  onChange,
}: FilterSelectProps) {
  return (
    <label className="relative block min-w-0 flex-1">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer appearance-none truncate rounded-control border border-input bg-sunken pr-8 pl-2.5 text-small text-fg shadow-e1 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/60 data-set:border-brand/60"
        data-set={value !== "" || undefined}
      >
        <option value="">{anyLabel}</option>
        {/* A value from an older list stays selectable instead of silently showing "any". */}
        {value !== "" && !options.some((o) => o.value === value) && (
          <option value={value}>{value}</option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-dim"
      />
    </label>
  );
}
