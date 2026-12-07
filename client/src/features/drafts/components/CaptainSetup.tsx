import { useState } from "react";
import { ArrowLeftIcon, LockIcon } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import FormAlert from "@/components/feedback/FormAlert";
import EmptySlot from "@/components/pitch/EmptySlot";
import FormationPicker from "@/components/pitch/FormationPicker";
import Pitch from "@/components/pitch/Pitch";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { DEFAULT_FORMATION, type Formation } from "@/lib/formation";
import type { Player } from "@/types";
import { bestSlotFor } from "../draftPlay";
import CaptainChip from "@/components/pitch/CaptainChip";

interface CaptainSetupProps {
  captain: Player;
  pending: boolean;
  error?: string | null;
  onBack: () => void;
  onConfirm: (formation: Formation, slotId: string) => void;
}

/**
 * After the captain pack: choose the formation (locked for the draft) and the captain's slot.
 * The builder's layout: the pitch, and beside it (above it below lg) a feature panel with the
 * captain's card, the formation rail and the actions.
 */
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
    <div
      className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-6"
      data-testid="captain-setup"
    >
      <HudPanel
        feature
        tone="gold"
        title="Captain"
        titleAs="h2"
        meta={formation}
        className="lg:col-start-2 lg:row-start-1 lg:self-start"
      >
        <div className="flex items-center gap-4 lg:flex-col lg:items-stretch">
          <div className="@container w-24 shrink-0 drop-shadow-[0_0_22px_rgb(247_201_72/0.25)] lg:mx-auto lg:w-36">
            <PlayerCard player={captain} variant="halftone" size="sm" fluid />
          </div>
          <div className="min-w-0 lg:text-center">
            <p className="display-game text-2xl leading-tight text-fg">{captain.name}</p>
            <p className="mt-1 text-sm text-dim">
              Halftone card and the armband. Tap a slot on the pitch to move them.
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-line pt-5">
          <FormationPicker value={formation} onChange={changeFormation} />
          <p className="mt-2 flex items-center gap-1.5 text-xs text-dim">
            <LockIcon className="size-3" aria-hidden />
            Locked once the draft starts.
          </p>
        </div>

        {error && (
          <div className="mt-4">
            <FormAlert message={error} />
          </div>
        )}

        <div className="mt-5 flex items-center gap-3 lg:flex-col lg:items-stretch">
          <GameButton
            size="md"
            onClick={() => onConfirm(formation, slotId)}
            disabled={pending}
            className="flex-1 lg:order-first lg:flex-none"
          >
            {pending ? "Saving…" : "Start drafting"}
          </GameButton>
          <Button variant="secondary" onClick={onBack} disabled={pending}>
            <ArrowLeftIcon data-icon="inline-start" aria-hidden />
            Back to pack
          </Button>
        </div>
      </HudPanel>

      <section aria-label="Pitch" className="min-w-0 lg:col-start-1 lg:row-start-1">
        <Pitch
          formation={formation}
          renderSlot={(slot) =>
            slot.id === slotId ? (
              <div className="relative">
                <PlayerCard player={captain} variant="halftone" size="mini" fluid />
                <CaptainChip />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSlotId(slot.id)}
                aria-label={`Move captain to ${slot.label}`}
                className="group block w-full cursor-pointer focus-visible:outline-none"
              >
                <EmptySlot slot={slot} pickable />
              </button>
            )
          }
        />
      </section>
    </div>
  );
}
