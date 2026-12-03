import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useNavigate } from "react-router";
import {
  setSlotPlayer,
  removeSlotPlayer,
  setSquadName,
  saveSquad,
  resetDraft,
} from "../draftSlice";
import { RotateCcw, Save } from "lucide-react";
import type { PitchSlot, Player } from "@/types";
import { averageRating } from "@/lib/squad";
import { PITCH_SLOTS } from "../constants/pitchSlots";
import PitchSlotCard from "../components/PitchSlotCard";
import PlayerPickerModal from "../components/PlayerPickerModal";

export default function Draft() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const playerPool = useAppSelector((state) => state.draft.playerPool);
  const activeDraft = useAppSelector((state) => state.draft.activeDraft);
  const squadName = useAppSelector((state) => state.draft.squadName);

  const [activeSlot, setActiveSlot] = useState<PitchSlot | null>(null);

  const draftedCount = Object.keys(activeDraft).length;
  const lockedPlayerIds = Object.values(activeDraft).map((p) => p.id);

  const totalRating = averageRating(Object.values(activeDraft));

  const currentCandidates = activeSlot
    ? playerPool.filter(
        (p) => p.position === activeSlot.category && !lockedPlayerIds.includes(p.id),
      )
    : [];

  const handleSelectPlayer = (player: Player) => {
    if (!activeSlot) return;
    dispatch(setSlotPlayer({ slotId: activeSlot.id, player }));
    setActiveSlot(null);
  };

  const handleSaveSquad = () => {
    if (draftedCount < 11) {
      alert("Please draft all 11 positions before saving your squad!");
      return;
    }
    dispatch(saveSquad());
    navigate("/collection");
  };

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
              className="w-full rounded-2xl border border-slate-800 bg-black/80 px-4 py-2.5 text-base font-semibold text-white transition focus:border-blue-600 focus:outline-none sm:text-lg"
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
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleSaveSquad}
              disabled={draftedCount < 11}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 font-['Kodchasan'] text-xs font-bold whitespace-nowrap text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:hover:bg-blue-600 sm:flex-none sm:px-7 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>Save Squad</span>
            </button>
            <button
              onClick={() => dispatch(resetDraft())}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 px-3.5 py-3 font-['Kodchasan'] text-xs font-semibold text-zinc-300 transition hover:bg-slate-800 active:scale-95 sm:text-sm"
              title="Reset Pitch"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        <div className="relative flex min-h-170 flex-col justify-between overflow-hidden rounded-3xl border border-emerald-900/50 bg-linear-to-b from-[#051a11] via-[#020e08] to-[#000000] p-3 shadow-2xl sm:min-h-195 sm:p-6 md:min-h-210 md:p-8 lg:p-10">
          <div className="pointer-events-none absolute inset-2 rounded-2xl border-2 border-emerald-500/10 sm:inset-4" />
          <div className="pointer-events-none absolute top-1/2 right-0 left-0 border-t border-emerald-500/10" />
          <div className="pointer-events-none absolute top-1/2 left-1/2 h-32 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-500/10 sm:h-48 sm:w-48 md:h-56 md:w-56" />
          <div className="pointer-events-none absolute top-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-b-2xl border-x border-b border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />
          <div className="pointer-events-none absolute bottom-2 left-1/2 h-20 w-48 -translate-x-1/2 rounded-t-2xl border-x border-t border-emerald-500/10 sm:h-28 sm:w-64 md:h-32 md:w-80" />

          <div className="relative z-10 mx-auto my-2 grid w-full max-w-4xl grid-cols-3 gap-2 sm:my-4 sm:gap-4 md:gap-6 lg:gap-8">
            {PITCH_SLOTS.filter((s) => s.row === "FWD").map((slot) => (
              <PitchSlotCard
                key={slot.id}
                slot={slot}
                player={activeDraft[slot.id]}
                onSelect={() => setActiveSlot(slot)}
                onRemove={() => dispatch(removeSlotPlayer(slot.id))}
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 grid w-full max-w-4xl grid-cols-3 gap-2 sm:my-4 sm:gap-4 md:gap-6 lg:gap-8">
            {PITCH_SLOTS.filter((s) => s.row === "MID").map((slot) => (
              <PitchSlotCard
                key={slot.id}
                slot={slot}
                player={activeDraft[slot.id]}
                onSelect={() => setActiveSlot(slot)}
                onRemove={() => dispatch(removeSlotPlayer(slot.id))}
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 grid w-full max-w-5xl grid-cols-4 gap-1.5 sm:my-4 sm:gap-3 md:gap-5 lg:gap-6">
            {PITCH_SLOTS.filter((s) => s.row === "DEF").map((slot) => (
              <PitchSlotCard
                key={slot.id}
                slot={slot}
                player={activeDraft[slot.id]}
                onSelect={() => setActiveSlot(slot)}
                onRemove={() => dispatch(removeSlotPlayer(slot.id))}
              />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 flex w-full max-w-xs justify-center sm:my-4">
            <div className="w-1/3 sm:w-44 md:w-48">
              {PITCH_SLOTS.filter((s) => s.row === "GK").map((slot) => (
                <PitchSlotCard
                  key={slot.id}
                  slot={slot}
                  player={activeDraft[slot.id]}
                  onSelect={() => setActiveSlot(slot)}
                  onRemove={() => dispatch(removeSlotPlayer(slot.id))}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {activeSlot && (
        <PlayerPickerModal
          slot={activeSlot}
          candidates={currentCandidates}
          onSelect={handleSelectPlayer}
          onClose={() => setActiveSlot(null)}
        />
      )}
    </div>
  );
}
