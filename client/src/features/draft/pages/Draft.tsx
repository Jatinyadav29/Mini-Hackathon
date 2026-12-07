import { useMemo, useState } from "react";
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
import { RotateCcw, Save, ShieldAlert } from "lucide-react";
import type { PitchSlot, Player } from "@/types";
import { getApiError } from "@/lib/api";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { averageRating, slotOf, squadChemistry, toSlots } from "@/lib/squad";
import { formationSlots } from "@/lib/formation";
import { resolveVariant } from "@/components/cards/cardVariants";
import CardThemeMenu from "@/features/squads/components/CardThemeMenu";
import CaptainMenu from "@/features/squads/components/CaptainMenu";
import { useCreateSquad } from "@/features/squads/hooks/useCreateSquad";
import FormationPicker from "@/components/pitch/FormationPicker";
import PlayerPicker from "@/features/players/components/PlayerPicker";
import DraftPitch from "../components/DraftPitch";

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

  const totalRating = averageRating(Object.values(activeDraft));
  const chemistry = useMemo(() => squadChemistry(formation, activeDraft), [formation, activeDraft]);
  // Keeper → attack, the pitch's order, for the captain list.
  const onPitch = formationSlots(formation).flatMap((s) => activeDraft[s.id] ?? []);
  const variantFor = (player: Player) =>
    resolveVariant(player, { theme: cardTheme, captain: player.id === captainId });

  const handleSelectPlayer = (player: Player) => {
    if (!activeSlot) return;
    dispatch(setSlotPlayer({ slotId: activeSlot.id, player }));
    setActiveSlot(null);
  };

  // The Save button is disabled until all 11 slots are filled.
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
          dispatch(clearDraft());
          navigate("/collection");
        },
      },
    );
  };
  const saveError = createSquad.error ? getApiError(createSquad.error).message : null;

  return (
    <div className="min-h-screen bg-[#000000] px-3 pt-4 pb-24 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:px-6 sm:pt-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6 md:space-y-8">
        <div className="flex flex-col items-stretch justify-between gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-4 shadow-2xl backdrop-blur-md sm:gap-6 sm:p-6 lg:flex-row lg:items-center">
          <div className="flex-1 space-y-1">
            <label className="block font-['Kodchasan'] text-xs font-semibold tracking-wider text-blue-500 uppercase">
              Squad Title
            </label>
            <input
              type="text"
              value={squadName}
              onChange={(e) => dispatch(setSquadName(e.target.value))}
              placeholder="My World Cup XI"
              maxLength={40}
              className="w-full rounded-2xl border border-slate-800 bg-black/80 px-4 py-2.5 text-base font-semibold text-white transition-transform focus:border-blue-600 focus:outline-none sm:text-lg"
            />
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-4">
            <div className="flex-1 rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:flex-initial sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Drafted
              </span>
              <span className="font-['Kodchasan'] text-base font-bold text-blue-500 sm:text-xl">
                {draftedCount} / 11
              </span>
            </div>
            <div className="flex-1 rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:flex-initial sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Avg Rating
              </span>
              <span className="font-['Kodchasan'] text-base font-bold text-amber-400 sm:text-xl">
                {totalRating > 0 ? totalRating : "--"}
              </span>
            </div>
            <div className="flex-1 rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:flex-initial sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Chemistry
              </span>
              <span
                data-testid="chemistry-total"
                className="font-['Kodchasan'] text-base font-bold text-chem-3 sm:text-xl"
              >
                {chemistry.total}
                <span className="text-xs text-zinc-500 sm:text-sm"> / {MAX_SQUAD_CHEMISTRY}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleSaveSquad}
              disabled={draftedCount < 11 || createSquad.isPending}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-['Kodchasan'] text-xs font-bold whitespace-nowrap text-white shadow-lg shadow-blue-600/30 transition-transform hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:hover:bg-blue-600 sm:flex-none sm:px-7 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>{createSquad.isPending ? "Saving…" : "Save Squad"}</span>
            </button>
            <button
              onClick={() => dispatch(resetDraft())}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 px-3.5 py-3 font-['Kodchasan'] text-xs font-semibold text-zinc-300 transition-transform hover:bg-slate-800 active:scale-95 sm:text-sm"
              title="Reset Pitch"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        {saveError && (
          <p role="alert" className="flex items-center gap-1.5 text-sm font-semibold text-red-400">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            {saveError}
          </p>
        )}

        <FormationPicker value={formation} onChange={(f) => dispatch(setFormation(f))} />

        <div className="flex flex-wrap items-center gap-2">
          <CardThemeMenu value={cardTheme} onChange={(theme) => dispatch(setCardTheme(theme))} />
          <CaptainMenu
            players={onPitch}
            value={captainId}
            onChange={(id) => dispatch(setCaptain(id))}
          />
        </div>

        <DraftPitch
          formation={formation}
          picks={activeDraft}
          chemistry={chemistry}
          onPickSlot={setActiveSlot}
          variantFor={variantFor}
        />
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
