import { useState } from "react";
import PlayerCard from "@/components/cards/PlayerCard";
import EmptySlot from "@/components/pitch/EmptySlot";
import FormationPicker from "@/components/pitch/FormationPicker";
import Pitch from "@/components/pitch/Pitch";
import { Button } from "@/components/ui/button";
import { DEFAULT_FORMATION, type Formation } from "@/lib/formation";
import type { Player } from "@/types";
import { bestSlotFor } from "../draftPlay";

interface CaptainSetupProps {
  captain: Player;
  pending: boolean;
  error?: string | null;
  onBack: () => void;
  onConfirm: (formation: Formation, slotId: string) => void;
}

/** After the captain pack: choose the formation (locked for the draft) and the captain's slot. */
export default function CaptainSetup({
  captain,
  pending,
  error,
  onBack,
  onConfirm,
}: CaptainSetupProps) {
  const [formation, setFormation] = useState<Formation>(DEFAULT_FORMATION);
  const [slotId, setSlotId] = useState(() => bestSlotFor(captain, DEFAULT_FORMATION).id);

  const changeFormation = (next: Formation) => {
    setFormation(next);
    setSlotId(bestSlotFor(captain, next).id);
  };

  return (
    <section className="space-y-6" data-testid="captain-setup">
      <div className="flex flex-col items-center gap-6 rounded-panel border border-line bg-surface p-4 sm:flex-row sm:items-center sm:p-6">
        <PlayerCard player={captain} size="sm" />
        <div className="flex-1 space-y-4">
          <div className="space-y-1">
            <h1 className="font-num text-2xl font-bold text-fg">Captain: {captain.name}</h1>
            <p className="text-sm text-dim">
              Pick a formation. It's fixed for the rest of the draft. Tap a slot to move your
              captain.
            </p>
          </div>
          <FormationPicker value={formation} onChange={changeFormation} />
          {error && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="ghost" onClick={onBack} disabled={pending}>
              Back to pack
            </Button>
            <Button
              variant="volt"
              size="lg"
              onClick={() => onConfirm(formation, slotId)}
              disabled={pending}
            >
              {pending ? "Saving…" : "Start drafting"}
            </Button>
          </div>
        </div>
      </div>

      <Pitch
        formation={formation}
        renderSlot={(slot) =>
          slot.id === slotId ? (
            <PlayerCard player={captain} size="mini" fluid />
          ) : (
            <button
              type="button"
              onClick={() => setSlotId(slot.id)}
              aria-label={`Move captain to ${slot.label}`}
              className="group block w-full cursor-pointer rounded-[14cqi] focus-visible:outline-none"
            >
              <EmptySlot slot={slot} />
            </button>
          )
        }
      />
    </section>
  );
}
