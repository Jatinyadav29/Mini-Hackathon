import { cn } from "@/lib/utils";

/** A booking: a small upright yellow card. */
export default function YellowCardIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[#f5c518] shadow-[0_0_6px_rgb(245_197_24/0.45)]",
        className,
      )}
    />
  );
}
