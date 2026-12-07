import { useMemo, useState } from "react";
import { playCue } from "@/features/sound/engine";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useNavigate } from "react-router";
import {
  setSlotPlayer,
  setSquadName,
  setFormation,
  setCardTheme,
  setCaptain,
  resetDraft,
  clearDraft,
} from "../draftSlice";
import type { PitchSlot, Player } from "@/types";
import { getApiError } from "@/lib/api";
import { averageRating, slotOf, squadChemistry, toSlots } from "@/lib/squad";
import { formationSlots } from "@/lib/formation";
import { resolveVariant } from "@/components/cards/cardVariants";
import FormAlert from "@/components/feedback/FormAlert";
import { HudPanel } from "@/components/ui/HudPanel";
import CardThemeMenu from "@/features/squads/components/CardThemeMenu";
import CaptainMenu from "@/features/squads/components/CaptainMenu";
import { useCreateSquad } from "@/features/squads/hooks/useCreateSquad";
import FormationPicker from "@/components/pitch/FormationPicker";
import PlayerPicker from "@/features/players/components/PlayerPicker";
import { lineRatings, SQUAD_SIZE } from "../squadStats";
import BuilderHeader from "../components/BuilderHeader";
import DraftPitch from "../components/DraftPitch";
import SquadHud from "../components/SquadHud";

const MENU_TRIGGER = "w-full justify-start [&>svg:last-child]:ml-auto";

/**
 * Free build: the squad builder screen. Header (name, Reset, Save), the pitch, the squad stats
 * HUD and a setup panel (formation, card theme, captain). lg+: HUD and setup beside the pitch;
 * below lg the HUD sits above the pitch and setup below it, so the pitch starts sooner.
 */
export default function Draft() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const activeDraft = useAppSelector((state) => state.draft.activeDraft);
  const squadName = useAppSelector((state) => state.draft.squadName);
  const formation = useAppSelector((state) => state.draft.formation);
  const cardTheme = useAppSelector((state) => state.draft.cardTheme);
  const captainId = useAppSelector((state) => state.draft.captainId);

  const [activeSlot, setActiveSlot] = useState<PitchSlot | null>(null);
  const createSquad = useCreateSquad();

  const draftedCount = Object.keys(activeDraft).length;

  const ovr = averageRating(Object.values(activeDraft));
  const chemistry = useMemo(() => squadChemistry(formation, activeDraft), [formation, activeDraft]);
  const lines = useMemo(() => lineRatings(formation, activeDraft), [formation, activeDraft]);
  // Keeper → attack, the pitch's order, for the captain list.
  const onPitch = formationSlots(formation).flatMap((s) => activeDraft[s.id] ?? []);
  const variantFor = (player: Player) =>
    resolveVariant(player, { theme: cardTheme, captain: player.id === captainId });

  const handleSelectPlayer = (player: Player) => {
    if (!activeSlot) return;
    dispatch(setSlotPlayer({ slotId: activeSlot.id, player }));
    playCue("confirm");
    setActiveSlot(null);
  };

  // The Save key is disabled until all 11 slots are filled.
  const handleSaveSquad = () => {
    createSquad.mutate(
      {
        name: squadName.trim() || "Custom XI",
        formation,
        slots: toSlots(activeDraft),
        cardTheme,
        captainSlot: slotOf(activeDraft, captainId),
      },
      {
        onSuccess: () => {
          playCue("confirm");
          dispatch(clearDraft());
          navigate("/collection");
        },
      },
    );
  };
  const saveError = createSquad.error ? getApiError(createSquad.error).message : null;

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <BuilderHeader
          name={squadName}
          onNameChange={(name) => dispatch(setSquadName(name))}
          canSave={draftedCount === SQUAD_SIZE}
          saving={createSquad.isPending}
          onSave={handleSaveSquad}
          canReset={draftedCount > 0}
          onReset={() => dispatch(resetDraft())}
        />

        {saveError && (
          <div className="mt-4">
            <FormAlert message={saveError} />
          </div>
        )}

        {/* Below lg: HUD, pitch, setup. lg+: pitch left; HUD over setup on the right. */}
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:gap-x-6">
          <SquadHud
            formation={formation}
            ovr={ovr}
            chemistry={chemistry.total}
            filled={draftedCount}
            lines={lines}
            className="lg:col-start-2 lg:row-start-1"
          />

          <section
            aria-label="Pitch"
            className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1"
          >
            <DraftPitch
              formation={formation}
              picks={activeDraft}
              chemistry={chemistry}
              onPickSlot={setActiveSlot}
              variantFor={variantFor}
              captainId={captainId}
            />
          </section>

          <HudPanel
            title="Setup"
            titleAs="h2"
            tone="none"
            className="lg:col-start-2 lg:row-start-2 lg:self-start"
          >
            <FormationPicker value={formation} onChange={(f) => dispatch(setFormation(f))} />
            <div className="mt-4 grid gap-2 xs:grid-cols-2 lg:grid-cols-1">
              <CardThemeMenu
                value={cardTheme}
                onChange={(theme) => dispatch(setCardTheme(theme))}
                className={MENU_TRIGGER}
              />
              <CaptainMenu
                players={onPitch}
                value={captainId}
                onChange={(id) => dispatch(setCaptain(id))}
                className={MENU_TRIGGER}
              />
            </div>
          </HudPanel>
        </div>
      </div>

      <PlayerPicker
        slot={activeSlot}
        formation={formation}
        picks={activeDraft}
        onSelect={handleSelectPlayer}
        onClose={() => setActiveSlot(null)}
        returnFocus={(slotId) => {
          // The filled card (a dnd-kit draggable), else the empty slot's button.
          const slot = document.querySelector(`[data-slot="${slotId}"]`);
          slot
            ?.querySelector<HTMLElement>('[aria-roledescription="draggable player"], button')
            ?.focus();
        }}
      />
    </div>
  );
}
