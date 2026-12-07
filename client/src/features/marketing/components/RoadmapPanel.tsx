import { CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HudPanel } from "@/components/ui/HudPanel";
import { cn } from "@/lib/utils";
import { ROADMAP, type PhaseStatus } from "../about";

const STATUS_TEXT: Record<PhaseStatus, string> = {
  done: "done",
  current: "in progress",
  next: "planned",
};

/**
 * The rebuild's phases as a progress track: done phases carry a check, the current one a volt
 * marker and a "Now" chip, later ones are dimmed. A rail joins the markers.
 */
export default function RoadmapPanel() {
  const current = ROADMAP.find((p) => p.status === "current");

  return (
    <HudPanel
      title="Roadmap"
      titleAs="h2"
      tone="volt"
      meta={current && `Phase ${current.id}`}
      className="h-full"
    >
      <ol className="relative">
        {ROADMAP.map((phase, i) => {
          const last = i === ROADMAP.length - 1;
          return (
            <li key={phase.id} className="relative flex gap-4 pb-5 last:pb-0">
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-8 bottom-0 left-[15px] w-0.5",
                    phase.status === "done" ? "bg-brand-bright/60" : "bg-line-strong",
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative grid size-8 shrink-0 place-items-center font-display text-sm font-bold nums-tabular [--cut:7px] chamfer",
                  phase.status === "done" && "bg-brand text-brand-fg",
                  phase.status === "current" &&
                    "bg-volt text-volt-fg drop-shadow-[0_0_10px_rgb(212_255_58/0.45)]",
                  phase.status === "next" &&
                    "bg-sunken text-faint shadow-[inset_0_0_0_1px_var(--hud-edge)]",
                )}
              >
                {phase.status === "done" ? <CheckIcon className="size-4" /> : phase.id}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "display-game text-xl leading-none",
                      phase.status === "next" ? "text-dim" : "text-fg",
                    )}
                  >
                    {phase.title}
                  </span>
                  {phase.status === "current" && <Badge variant="volt">Now</Badge>}
                  <span className="sr-only">
                    (phase {phase.id}, {STATUS_TEXT[phase.status]})
                  </span>
                </p>
                <p className="mt-1 text-small text-dim">{phase.line}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </HudPanel>
  );
}
