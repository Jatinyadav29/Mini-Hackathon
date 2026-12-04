import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import Pitch from "@/components/pitch/Pitch";
import { getApiError } from "@/lib/api";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { formationSlots } from "@/lib/formation";
import { averageRating, squadChemistry } from "@/lib/squad";
import { cn } from "@/lib/utils";
import type { Draft, Player } from "@/types";
import { openSlot, pickPlayer } from "../api/draftsApi";
import { chemistryGain, draftPicks, openPick } from "../draftPlay";
import { useDraftMutation } from "../hooks/useDraftMutation";
import { useFinishDraft } from "../hooks/useFinishDraft";
import DraftModeSlot from "./DraftModeSlot";
import FinishPanel from "./FinishPanel";
import PackReveal from "./PackReveal";

const gainClass = (gain: number) =>
  gain >= 3 ? "text-chem-3" : gain >= 1 ? "text-chem-2" : gain === 0 ? "text-dim" : "text-danger";

/** Draft status "drafting": the pitch, one pack per empty slot, then save. */
export default function DraftingStage({ draft }: { draft: Draft }) {
  const navigate = useNavigate();
  const formation = draft.formation ?? "4-3-3";
  const slots = formationSlots(formation);
  const picks = useMemo(() => draftPicks(draft), [draft]);
  const chemistry = useMemo(() => squadChemistry(formation, picks), [formation, picks]);
  const pending = openPick(draft);
  const pendingSlot = slots.find((s) => s.id === pending?.slotId);

  const [hiddenSlot, setHiddenSlot] = useState<string | null>(null);
  // Each pack plays once; re-shown after "Back to pitch" it is face up.
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set());
  const open = useDraftMutation(openSlot);
  const pick = useDraftMutation(pickPlayer);
  const finish = useFinishDraft();

  const filled = Object.keys(picks).length;
  const complete = filled === slots.length;
  const mutationError = [open.error, pick.error].find(Boolean);
  const pitchError = mutationError ? getApiError(mutationError).message : null;

  const showPack = pending && pendingSlot && hiddenSlot !== pending.slotId;

  const onOpen = (slotId: string) => {
    if (pending?.slotId === slotId) setHiddenSlot(null);
    else open.mutate({ id: draft.id, slotId });
  };

  const onPick = (player: Player) => {
    if (!pending) return;
    pick.mutate({ id: draft.id, slotId: pending.slotId, playerId: player.id });
  };

  const stats = [
    { label: "Picked", value: `${filled} / ${slots.length}`, className: "text-brand-bright" },
    {
      label: "Rating",
      value: filled ? averageRating(Object.values(picks)) : "--",
      className: "text-warning",
    },
    {
      label: "Chemistry",
      value: `${chemistry.total} / ${MAX_SQUAD_CHEMISTRY}`,
      className: "text-chem-3",
      testId: "chemistry-total",
    },
  ];

  return (
    <section className="space-y-6" data-testid="drafting">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-num text-xs font-bold tracking-[0.3em] text-brand-bright uppercase">
            Draft · {formation}
          </p>
          <h1 className="font-num text-2xl font-bold text-fg">
            {complete ? "Your XI is ready" : "Tap a slot to open its pack"}
          </h1>
        </div>
        <dl className="flex gap-2">
          {stats.map(({ label, value, className, testId }) => (
            <div
              key={label}
              className="rounded-control border border-line bg-surface px-3 py-1.5 text-center"
            >
              <dt className="text-[0.7rem] text-dim">{label}</dt>
              <dd data-testid={testId} className={cn("font-num text-lg font-bold", className)}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {pitchError && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {pitchError}
        </p>
      )}

      {complete && (
        <FinishPanel
          pending={finish.isPending}
          error={finish.error ? getApiError(finish.error).message : null}
          onFinish={(name, visibility) =>
            finish.mutate(
              { id: draft.id, name, visibility },
              { onSuccess: (squad) => navigate(`/squad/${squad.id}`) },
            )
          }
        />
      )}

      <Pitch
        formation={formation}
        chemistry={chemistry}
        renderSlot={(slot) => (
          <DraftModeSlot
            slot={slot}
            player={picks[slot.id]}
            captain={picks[slot.id]?.id === draft.captain?.id}
            packOpen={pending?.slotId === slot.id}
            opening={open.isPending && open.variables?.slotId === slot.id}
            blocked={open.isPending || (pending !== undefined && pending.slotId !== slot.id)}
            onOpen={() => onOpen(slot.id)}
          />
        )}
      />

      {showPack && (
        <PackReveal
          key={pending.slotId}
          title={`${pendingSlot.label} pack`}
          subtitle="Pick one. The number under each card is the chemistry it adds."
          players={pending.candidates}
          animate={!seen.has(pending.slotId)}
          onRevealed={() => setSeen((s) => new Set(s).add(pending.slotId))}
          confirmLabel="Pick player"
          pending={pick.isPending}
          error={pick.error ? getApiError(pick.error).message : null}
          layoutPrefix="pack-"
          renderMeta={(player) => {
            const gain = chemistryGain(formation, picks, pending.slotId, player);
            return (
              <span className={gainClass(gain)}>
                {gain > 0 ? "+" : ""}
                {gain} chem
              </span>
            );
          }}
          onConfirm={onPick}
          onHide={() => setHiddenSlot(pending.slotId)}
        />
      )}
    </section>
  );
}
