import { useMemo, useState } from "react";
import { playCue } from "@/features/sound/engine";
import { useNavigate } from "react-router";
import FormAlert from "@/components/feedback/FormAlert";
import ChemGain from "@/components/pitch/ChemGain";
import Pitch from "@/components/pitch/Pitch";
import SquadHud from "@/features/draft/components/SquadHud";
import { lineRatings } from "@/features/draft/squadStats";
import { getApiError } from "@/lib/api";
import { formationSlots } from "@/lib/formation";
import { averageRating, chemistryGain, squadChemistry } from "@/lib/squad";
import type { Draft, Player } from "@/types";
import { openSlot, pickPlayer } from "../api/draftsApi";
import { draftPicks, openPick, packProgress } from "../draftPlay";
import { useDraftMutation } from "../hooks/useDraftMutation";
import { useFinishDraft } from "../hooks/useFinishDraft";
import DraftModeSlot from "./DraftModeSlot";
import FinishPanel from "./FinishPanel";
import PackReveal from "./PackReveal";
import PacksPanel from "./PacksPanel";

/**
 * Draft status "drafting": the builder's layout. The pitch (one pack per empty slot), and beside
 * it (lg+) the squad HUD over the Packs panel, which the Save panel replaces once all 11 are in.
 * Below lg: HUD, Save (when complete), pitch, Packs.
 */
export default function DraftingStage({ draft }: { draft: Draft }) {
  const navigate = useNavigate();
  const formation = draft.formation ?? "4-3-3";
  const slots = formationSlots(formation);
  const picks = useMemo(() => draftPicks(draft), [draft]);
  const chemistry = useMemo(() => squadChemistry(formation, picks), [formation, picks]);
  const lines = useMemo(() => lineRatings(formation, picks), [formation, picks]);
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
    pick.mutate(
      { id: draft.id, slotId: pending.slotId, playerId: player.id },
      { onSuccess: () => playCue("confirm") },
    );
  };

  const side = "lg:col-start-2 lg:row-start-2 lg:self-start";

  return (
    <div
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:gap-x-6"
      data-testid="drafting"
    >
      <SquadHud
        formation={formation}
        ovr={averageRating(Object.values(picks))}
        chemistry={chemistry.total}
        filled={filled}
        lines={lines}
        className="lg:col-start-2 lg:row-start-1"
      />

      {complete && (
        <FinishPanel
          className={side}
          pending={finish.isPending}
          error={finish.error ? getApiError(finish.error).message : null}
          onFinish={(name, visibility) =>
            finish.mutate(
              { id: draft.id, name, visibility },
              {
                onSuccess: (squad) => {
                  playCue("confirm");
                  navigate(`/squad/${squad.id}`);
                },
              },
            )
          }
        />
      )}

      <section
        aria-label="Pitch"
        className="min-w-0 space-y-4 lg:col-start-1 lg:row-span-2 lg:row-start-1"
      >
        <FormAlert message={pitchError} />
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
      </section>

      {!complete && (
        <PacksPanel
          className={side}
          progress={packProgress(draft)}
          hiddenPack={pendingSlot && !showPack ? pendingSlot.label : null}
          onShowPack={() => setHiddenSlot(null)}
        />
      )}

      {showPack && (
        <PackReveal
          key={pending.slotId}
          kicker={`${pendingSlot.posCode} pack`}
          title={pendingSlot.label}
          subtitle="Pick one. The number under each card is the chemistry it adds."
          players={pending.candidates}
          animate={!seen.has(pending.slotId)}
          onRevealed={() => setSeen((s) => new Set(s).add(pending.slotId))}
          confirmLabel="Pick player"
          pending={pick.isPending}
          error={pick.error ? getApiError(pick.error).message : null}
          layoutPrefix="pack-"
          renderMeta={(player) => (
            <ChemGain gain={chemistryGain(formation, picks, pending.slotId, player)} />
          )}
          onConfirm={onPick}
          onHide={() => setHiddenSlot(pending.slotId)}
        />
      )}
    </div>
  );
}
