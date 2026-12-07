import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import { Button } from "@/components/ui/button";
import type { DraftStep } from "../draftPlay";
import DraftSteps from "./DraftSteps";

const TITLES: Record<DraftStep, string> = {
  captain: "Pick your captain",
  packs: "Open your packs",
  save: "Your XI is ready",
};

interface DraftHeaderProps {
  step: DraftStep;
  packs: { opened: number; total: number };
  restarting: boolean;
  restartError?: string | null;
  onRestart: (done: () => void) => void;
}

/**
 * Draft mode's title row: a "Draft mode" kicker over the step's title, the step tracker, and
 * New draft, which asks before abandoning the run in progress.
 */
export default function DraftHeader({
  step,
  packs,
  restarting,
  restartError,
  onRestart,
}: DraftHeaderProps) {
  const [confirm, setConfirm] = useState(false);

  return (
    <header className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="hud-label text-brand-bright">Draft mode</p>
          <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
            {TITLES[step]}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <DraftSteps step={step} packs={packs} />
          {confirm ? (
            <div className="flex flex-wrap items-center gap-2 text-sm" role="group">
              <span className="text-dim">Abandon this draft?</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
                Keep drafting
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={restarting}
                onClick={() => onRestart(() => setConfirm(false))}
              >
                {restarting ? "Starting…" : "Start over"}
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => setConfirm(true)}>
              <RotateCcwIcon data-icon="inline-start" aria-hidden />
              New draft
            </Button>
          )}
        </div>
      </div>
      <FormAlert message={restartError} />
    </header>
  );
}
