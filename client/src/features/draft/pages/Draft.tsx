import { useMemo, useState } from "react";
import { playCue } from "@/features/sound/engine";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Link, useNavigate } from "react-router";
import { Shuffle } from "lucide-react";
import { builderActions, type BuilderMode } from "../draftSlice";
import { budgetTier, isBudgetCap, slotAllowance, squadCost } from "../budget";
import type { PitchSlot, Player } from "@/types";
import { getApiError } from "@/lib/api";
import { averageRating, slotOf, squadChemistry, toSlots } from "@/lib/squad";
import { formationSlots } from "@/lib/formation";
import { resolveVariant } from "@/components/cards/cardVariants";
import FormAlert from "@/components/feedback/FormAlert";
import { cn } from "@/lib/utils";
import { HudPanel } from "@/components/ui/HudPanel";
import CardThemeMenu from "@/features/squads/components/CardThemeMenu";
import CaptainMenu from "@/features/squads/components/CaptainMenu";
import { useCreateSquad } from "@/features/squads/hooks/useCreateSquad";
import { useRemixSquad } from "@/features/squads/hooks/useRemixSquad";
import FormationPicker from "@/components/pitch/FormationPicker";
import PlayerPicker from "@/features/players/components/PlayerPicker";
import { lineRatings, SQUAD_SIZE } from "../squadStats";
import BudgetPanel from "../components/BudgetPanel";
import BudgetStart from "../components/BudgetStart";
import BuilderHeader from "../components/BuilderHeader";
import DraftPitch from "../components/DraftPitch";
import CoachDialog from "../components/CoachDialog";
import SquadHud from "../components/SquadHud";

const MENU_TRIGGER = "w-full justify-start [&>svg:last-child]:ml-auto";

interface DraftProps {
  /** Which builder: Free build (`/draft`) or Budget build (`/draft/budget`). */
  mode?: BuilderMode;
}

/**
 * The squad builder screen. Header (name, Reset, Save), the pitch, the squad stats HUD and a
 * setup panel (formation, card theme, captain). lg+: HUD and setup beside the pitch; below lg
 * the HUD sits above the pitch and setup below it, so the pitch starts sooner.
 * Budget build: a tier start screen first, then the same screen with a Budget panel under the
 * HUD, a picker that lists only what the coins left can buy, and Save as a budget squad.
 */
export default function Draft({ mode = "free" }: DraftProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const builder = useAppSelector((state) => (mode === "budget" ? state.budget : state.draft));
  const { activeDraft, squadName, formation, cardTheme, captainId, remixOf, budget } = builder;
  const {
    setSlotPlayer,
    moveSlotPlayer,
    removeSlotPlayer,
    setSquadName,
    setFormation,
    setCardTheme,
    setCaptain,
    resetDraft,
    clearDraft,
    dropRemix,
    startBudget,
    setBudget,
  } = builderActions[mode];

  const [activeSlot, setActiveSlot] = useState<PitchSlot | null>(null);
  const createSquad = useCreateSquad();
  const remixSquad = useRemixSquad();
  // A remix saves through `POST /squads/:id/remix`, which links it to the original.
  const save = remixOf ? remixSquad : createSquad;
  // Set when the original went private or was deleted mid-remix (the link is dropped then).
  const [sourceGone, setSourceGone] = useState(false);

  const draftedCount = Object.keys(activeDraft).length;
  const cost = squadCost(activeDraft);
  const overBudget = budget !== null && cost > budget;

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
    const input = {
      name: squadName.trim() || "Custom XI",
      formation,
      slots: toSlots(activeDraft),
      cardTheme,
      captainSlot: slotOf(activeDraft, captainId),
      ...(budget !== null && isBudgetCap(budget) && { budget }),
    };
    const onSuccess = () => {
      playCue("confirm");
      dispatch(clearDraft());
      navigate("/collection");
    };
    setSourceGone(false);
    if (!remixOf) return createSquad.mutate(input, { onSuccess });
    remixSquad.mutate(
      { sourceId: remixOf.id, input },
      {
        onSuccess,
        onError: (error) => {
          if (getApiError(error).status !== 404) return;
          dispatch(dropRemix());
          setSourceGone(true);
        },
      },
    );
  };
  const saveError = sourceGone
    ? "The squad you were remixing is no longer available. Save again to keep this as a new squad."
    : save.error
      ? getApiError(save.error).message
      : null;

  if (mode === "budget" && budget === null) {
    return (
      <div className="bg-stage font-ui">
        <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
          <BudgetStart
            onStart={(cap) => {
              playCue("confirm");
              dispatch(startBudget(cap));
            }}
          />
        </div>
      </div>
    );
  }

  const kicker = remixOf
    ? "Remix"
    : budget !== null
      ? `Budget build · ${budgetTier(budget)?.name ?? budget.toLocaleString()}`
      : undefined;

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <BuilderHeader
          kicker={kicker}
          name={squadName}
          onNameChange={(name) => dispatch(setSquadName(name))}
          canSave={draftedCount === SQUAD_SIZE && !overBudget}
          saving={save.isPending}
          onSave={handleSaveSquad}
          canReset={draftedCount > 0}
          onReset={() => dispatch(resetDraft())}
        />

        {remixOf && (
          <p className="mt-3 flex items-center gap-1.5 text-small text-dim">
            <Shuffle aria-hidden className="size-3.5 shrink-0 text-faint" />
            <span className="min-w-0">
              Remixing{" "}
              <Link
                to={`/squad/${remixOf.id}`}
                className="font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-brand-bright"
              >
                {remixOf.name}
              </Link>{" "}
              by {remixOf.ownerName}. Reset to start from scratch instead.
            </span>
          </p>
        )}

        {saveError && (
          <div className="mt-4">
            <FormAlert message={saveError} />
          </div>
        )}

        {/* Below lg: HUD, pitch, setup. lg+: pitch left; HUD over setup on the right. */}
        <div
          className={cn(
            "mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-x-6",
            budget !== null ? "lg:grid-rows-[auto_auto_1fr]" : "lg:grid-rows-[auto_1fr]",
          )}
        >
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
            className={cn(
              "min-w-0 lg:col-start-1 lg:row-start-1",
              budget !== null ? "lg:row-span-3" : "lg:row-span-2",
            )}
          >
            <DraftPitch
              formation={formation}
              picks={activeDraft}
              chemistry={chemistry}
              onPickSlot={setActiveSlot}
              variantFor={variantFor}
              captainId={captainId}
              onMove={(from, to) => dispatch(moveSlotPlayer({ from, to }))}
              onRemove={(slotId) => dispatch(removeSlotPlayer(slotId))}
            />
          </section>

          {budget !== null && (
            <BudgetPanel
              cap={budget}
              cost={cost}
              open={SQUAD_SIZE - draftedCount}
              onCapChange={(cap) => dispatch(setBudget(cap))}
              className="lg:col-start-2 lg:row-start-2"
            />
          )}

          <HudPanel
            title="Setup"
            titleAs="h2"
            tone="none"
            className={cn(
              "lg:col-start-2 lg:self-start",
              budget !== null ? "lg:row-start-3" : "lg:row-start-2",
            )}
          >
            <CoachDialog
              saving={save.isPending}
              formation={formation}
              picks={activeDraft}
              budget={budget}
              onApply={(players) => {
                dispatch(builderActions[mode].applyLineup(players));
                createSquad.reset();
                remixSquad.reset();
                setSourceGone(false);
              }}
            />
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
        maxPrice={
          budget !== null && activeSlot
            ? slotAllowance(activeDraft, budget, activeSlot.id)
            : undefined
        }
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
