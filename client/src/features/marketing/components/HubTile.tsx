import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { ChevronRightIcon, LockIcon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HudPanel, type HudTone } from "@/components/ui/HudPanel";
import { cn } from "@/lib/utils";

interface HubTileProps {
  title: string;
  line: string;
  icon: LucideIcon;
  tone: HudTone;
  /** Route. Without one the tile is a locked mode ("Coming soon"). */
  to?: string;
  variants: Variants;
}

/**
 * A secondary mode on the menu hub: icon well, condensed title, one line. The whole tile is the
 * link; hover lifts it and lights its rim, the chevron nudges right. A locked tile is plain
 * content (not focusable) with a lock and a "Coming soon" chip.
 */
export default function HubTile({ title, line, icon: Icon, tone, to, variants }: HubTileProps) {
  const locked = !to;

  const body = (
    <HudPanel
      tone={tone}
      pad="md"
      className={cn(
        "h-full",
        !locked &&
          "transition-[translate,filter] duration-(--dur-fast) ease-swift group-hover/tile:-translate-y-0.5 group-hover/tile:drop-shadow-[0_0_16px_rgb(111_155_255/0.35)] motion-reduce:group-hover/tile:translate-y-0",
      )}
    >
      <div className="flex h-full items-center gap-4">
        <span
          aria-hidden
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-control bg-sunken shadow-[inset_0_0_0_1px_var(--hud-edge)] [&_svg]:size-5.5",
            locked ? "text-faint" : "text-brand-bright",
          )}
        >
          {locked ? <LockIcon /> : <Icon />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span
              className={cn(
                "display-game text-[1.75rem] leading-none",
                locked ? "text-dim" : "text-fg",
              )}
            >
              {title}
            </span>
            {locked && <Badge variant="outline">Coming soon</Badge>}
          </span>
          <span className="mt-1.5 block text-small text-dim">{line}</span>
        </span>
        {!locked && (
          <ChevronRightIcon
            aria-hidden
            className="size-5 shrink-0 text-dim transition-transform duration-(--dur-fast) ease-swift group-hover/tile:translate-x-1 group-hover/tile:text-fg motion-reduce:group-hover/tile:translate-x-0"
          />
        )}
      </div>
    </HudPanel>
  );

  return (
    <motion.li variants={variants} data-tick className="flex">
      {locked ? (
        <div className="w-full" aria-label={`${title}: coming soon`} role="group">
          {body}
        </div>
      ) : (
        <Link
          to={to}
          className="group/tile block w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {body}
        </Link>
      )}
    </motion.li>
  );
}
