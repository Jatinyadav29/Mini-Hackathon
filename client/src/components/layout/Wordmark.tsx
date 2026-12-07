import { Link } from "react-router";
import { cn } from "@/lib/utils";

/** "SquadDraft" in the display face. Links home. */
export default function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn(
        "rounded-control display-game text-xl leading-none text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
        className,
      )}
    >
      Squad<span className="text-volt">Draft</span>
    </Link>
  );
}
