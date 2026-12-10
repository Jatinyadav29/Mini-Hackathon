import { cn } from "@/lib/utils";

/** A small football glyph (our own drawing): a ball with a centre panel. */
export default function BallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={cn("size-3.5 shrink-0", className)}>
      <circle cx="8" cy="8" r="6.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5.2 10.6 7.1 9.6 10.1H6.4L5.4 7.1Z" fill="currentColor" />
      <path
        d="M8 5.2V1.4M10.6 7.1l3.5-1.2M9.6 10.1l2.2 3M6.4 10.1l-2.2 3M5.4 7.1 1.9 5.9"
        stroke="currentColor"
        strokeWidth="1.1"
      />
    </svg>
  );
}
