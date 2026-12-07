import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DraftStep } from "../draftPlay";

interface DraftStepsProps {
  step: DraftStep;
  /** Slot packs picked so far, for the middle step's count. */
  packs: { opened: number; total: number };
  className?: string;
}

const STEPS: { id: DraftStep; label: string }[] = [
  { id: "captain", label: "Captain" },
  { id: "packs", label: "Packs" },
  { id: "save", label: "Save" },
];

/**
 * The draft's three steps as a HUD tracker: chamfered cells joined by a rail. Done steps show a
 * tick, the current one is raised with a volt rail along its bottom edge.
 */
export default function DraftSteps({ step, packs, className }: DraftStepsProps) {
  const current = STEPS.findIndex((s) => s.id === step);
  return (
    <ol aria-label="Draft progress" className={cn("flex items-center", className)}>
      {STEPS.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s.id} className="flex items-center">
            {i > 0 && (
              <span
                aria-hidden
                className={cn("h-px w-3 sm:w-5", done || active ? "bg-volt/60" : "bg-line-strong")}
              />
            )}
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "relative flex h-9 items-center gap-2 px-3 [--cut:7px] chamfer",
                active
                  ? "bg-surface-3 text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]"
                  : "bg-sunken text-dim",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-5 place-items-center font-display text-sm leading-none font-bold italic [--cut:4px] chamfer",
                  done && "bg-volt text-volt-fg",
                  active && "bg-brand text-brand-fg",
                  !done && !active && "bg-surface-2 text-faint",
                )}
              >
                {done ? <CheckIcon className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className="hud-label">
                {s.label}
                {s.id === "packs" && (
                  <span className="ml-1.5 text-dim nums-tabular">
                    {packs.opened}/{packs.total}
                  </span>
                )}
              </span>
              {done && <span className="sr-only">(done)</span>}
              {active && (
                <span
                  aria-hidden
                  className="absolute inset-x-2 bottom-0 h-0.5 bg-volt shadow-[0_0_8px_var(--volt)]"
                />
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
