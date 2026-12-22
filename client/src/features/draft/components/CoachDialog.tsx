import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import FormAlert from "@/components/feedback/FormAlert";
import { api, getApiError } from "@/lib/api";
import { formationSlots, type Formation } from "@/lib/formation";
import { averageRating, squadChemistry, toSlots } from "@/lib/squad";
import type { SquadPlayers } from "@/types";
import { SQUAD_SIZE } from "../squadStats";

interface Proposal {
  players: SquadPlayers;
  cost: number;
  cap: number | null;
  priorities: string[];
  tactic: string;
}
interface Report {
  strength: string;
  weakness: string;
  adjustment: string;
}
interface Props {
  saving: boolean;
  formation: Formation;
  picks: SquadPlayers;
  budget: number | null;
  onApply: (players: SquadPlayers) => void;
}

export default function CoachDialog({ saving, formation, picks, budget, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("Counter-attacking XI" + (budget ? "" : " under 900 coins"));
  const count = Object.keys(picks).length;
  const coach = useMutation({
    mutationFn: async (action: "build" | "analyze") => {
      const body =
        action === "build"
          ? { formation, prompt, budget: budget ?? undefined }
          : { formation, slots: toSlots(picks) };
      const response = await api.post<{ data: Proposal | Report }>(`/coach/${action}`, body, {
        timeout: 30000,
      });
      return response.data.data;
    },
  });
  const result = coach.data;
  function toggle(next: boolean) {
    setOpen(next);
    if (!next) coach.reset();
  }
  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild>
        <Button disabled={saving} variant="secondary" className="mb-4 w-full">
          <BrainCircuit aria-hidden />
          AI coach
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] grid-cols-[minmax(0,1fr)] overflow-y-auto p-5 sm:p-7">
        <DialogHeader>
          <DialogTitle>AI coach · {formation}</DialogTitle>
          <DialogDescription>
            Preview a new XI{budget ? ` within ${budget} coins` : ""} or analyze your current team.
            Your request or lineup goes to the AI provider.
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (prompt.trim() && !coach.isPending) coach.mutate("build");
          }}
        >
          <label htmlFor="coach-prompt" className="hud-label">
            Playing style and coin limit
          </label>
          <Input
            id="coach-prompt"
            value={prompt}
            maxLength={240}
            disabled={coach.isPending}
            onChange={(e) => {
              setPrompt(e.target.value);
              coach.reset();
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button disabled={!prompt.trim() || coach.isPending} type="submit">
              Build XI
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={count !== SQUAD_SIZE || coach.isPending}
              onClick={() => coach.mutate("analyze")}
            >
              Analyze XI
            </Button>
          </div>
          {count !== SQUAD_SIZE && (
            <p className="text-xs text-dim">Fill all 11 slots to unlock analysis.</p>
          )}
        </form>
        {coach.isPending && (
          <p role="status">
            {coach.variables === "build" ? "Selecting players…" : "Reading your lineup…"}
          </p>
        )}
        {coach.error && <FormAlert message={getApiError(coach.error).message} />}
        {result && (
          <div aria-live="polite" className="grid gap-3 wrap-anywhere">
            {"players" in result ? (
              <>
                <p className="hud-label text-brand-bright">
                  {result.cost}
                  {result.cap !== null ? ` / ${result.cap}` : ""} coins ·{" "}
                  {averageRating(Object.values(result.players))} OVR ·{" "}
                  {squadChemistry(formation, result.players).total}/33 chem
                </p>
                <p>
                  <strong>{result.priorities.join(" · ").toUpperCase()}</strong> — {result.tactic}
                </p>
                <ul className="divide-y divide-line">
                  {formationSlots(formation).map((slot) => {
                    const player = result.players[slot.id];
                    return (
                      player && (
                        <li key={slot.id} className="flex items-center gap-2 py-1">
                          <span className="w-10 shrink-0 hud-label text-dim">
                            {slot.id.toUpperCase()}
                          </span>
                          <span className="flex-1">{player.name}</span>
                          <strong>{player.rating}</strong>
                          <span className="w-16 text-right text-xs text-dim">
                            {player.price} coins
                          </span>
                        </li>
                      )
                    );
                  })}
                </ul>
                {count > 0 && (
                  <p className="text-xs text-dim">
                    Applying starts a new XI and clears your picks, captain and remix link.
                  </p>
                )}
                <Button
                  onClick={() => {
                    onApply(result.players);
                    toggle(false);
                  }}
                >
                  {count ? "Replace current XI" : "Use this XI"}
                </Button>
              </>
            ) : (
              <dl className="grid gap-3">
                {(["strength", "weakness", "adjustment"] as const).map((key) => (
                  <div key={key}>
                    <dt className="hud-label text-brand-bright">{key}</dt>
                    <dd>{result[key]}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
