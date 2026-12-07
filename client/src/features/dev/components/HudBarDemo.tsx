import { CoinsIcon } from "lucide-react";
import { RankBadge } from "@/components/ui/RankBadge";
import { cn } from "@/lib/utils";

const NAV = ["Play", "Build", "Squads"] as const;

/**
 * HUD bar pattern (App shell v2): brand mark, nav with a lit rail under the
 * active item, and the player's status (coins, rank, avatar) on the right.
 * Demo only; the real navbar ships with the App shell v2 item.
 */
const HudBarDemo = () => (
  <div className="relative flex h-14 items-center gap-6 rounded-panel bg-glass px-4 shadow-e2 ring-1 ring-hud-edge backdrop-blur-md">
    <span className="display-game text-xl text-fg">
      Squad<span className="text-volt">Draft</span>
    </span>
    <nav aria-label="Demo" className="hidden h-full items-stretch gap-1 sm:flex">
      {NAV.map((label, i) => (
        <a
          key={label}
          href="#layouts"
          aria-current={i === 0 ? "page" : undefined}
          className={cn(
            "relative flex items-center px-3 hud-label outline-none focus-visible:text-fg",
            i === 0 ? "text-fg" : "text-dim hover:text-fg",
          )}
        >
          {label}
          {i === 0 && (
            <span
              aria-hidden
              className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-volt shadow-[0_0_10px_var(--volt)]"
            />
          )}
        </a>
      ))}
    </nav>
    <div className="ml-auto flex items-center gap-4">
      <span className="flex items-center gap-1.5 font-display text-lg font-bold text-rank-gold nums-tabular">
        <CoinsIcon className="size-4" aria-hidden /> 12,450
      </span>
      <RankBadge rank="elite" level={2} size="sm" label={null} />
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-control bg-surface-3 font-display font-bold text-fg ring-1 ring-hud-edge"
      >
        KM
      </span>
    </div>
  </div>
);

export default HudBarDemo;
