import { useState } from "react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useNavigate } from "react-router";
import {
  setSlotPlayer,
  removeSlotPlayer,
  setSquadName,
  saveSquad,
  resetDraft,
} from "../Redux/Features/draftSlice";
import { Plus, X, UserCheck, RotateCcw, Save, ShieldAlert } from "lucide-react";
import type { PitchSlot, Player } from "@/types";

const PITCH_SLOTS: PitchSlot[] = [
  {
    id: "slot_lw",
    label: "Left Wing",
    category: "FWD",
    row: "FWD",
    posCode: "LW",
  },
  {
    id: "slot_st",
    label: "Striker",
    category: "FWD",
    row: "FWD",
    posCode: "ST",
  },
  {
    id: "slot_rw",
    label: "Right Wing",
    category: "FWD",
    row: "FWD",
    posCode: "RW",
  },
  {
    id: "slot_cm1",
    label: "Left Mid",
    category: "MID",
    row: "MID",
    posCode: "CM",
  },
  {
    id: "slot_cm2",
    label: "Central Mid",
    category: "MID",
    row: "MID",
    posCode: "CAM",
  },
  {
    id: "slot_cam",
    label: "Right Mid",
    category: "MID",
    row: "MID",
    posCode: "CM",
  },
  {
    id: "slot_lb",
    label: "Left Back",
    category: "DEF",
    row: "DEF",
    posCode: "LB",
  },
  {
    id: "slot_cb1",
    label: "Center Back 1",
    category: "DEF",
    row: "DEF",
    posCode: "CB",
  },
  {
    id: "slot_cb2",
    label: "Center Back 2",
    category: "DEF",
    row: "DEF",
    posCode: "CB",
  },
  {
    id: "slot_rb",
    label: "Right Back",
    category: "DEF",
    row: "DEF",
    posCode: "RB",
  },
  {
    id: "slot_gk",
    label: "Goalkeeper",
    category: "GK",
    row: "GK",
    posCode: "GK",
  },
];

export default function Draft() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const playerPool = useAppSelector((state) => state.draft.playerPool);
  const activeDraft = useAppSelector((state) => state.draft.activeDraft);
  const squadName = useAppSelector((state) => state.draft.squadName);

  const [activeSlot, setActiveSlot] = useState<PitchSlot | null>(null);

  const draftedCount = Object.keys(activeDraft).length;
  const lockedPlayerIds = Object.values(activeDraft).map((p) => p.id);

  const totalRating =
    draftedCount > 0
      ? Math.round(
          Object.values(activeDraft).reduce((sum, p) => sum + (p.rating || 80), 0) / draftedCount,
        )
      : 0;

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md sm:p-6">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-800 bg-[#0a0d14] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-black/60 p-4 sm:p-6">
              <div>
                <h3 className="text-lg font-bold text-white sm:text-xl">Draft Candidate</h3>
                <p className="font-['Kodchasan'] text-xs text-zinc-400 sm:text-sm">
                  Position:{" "}
                  <span className="font-semibold text-blue-500">
                    {activeSlot.label} ({activeSlot.posCode})
                  </span>
                </p>
              </div>
              <button
                onClick={() => setActiveSlot(null)}
                className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900 p-2 text-zinc-400 transition hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid flex-1 scrollbar-thin scrollbar-thumb-slate-700 auto-rows-max grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-3 sm:gap-5 sm:p-6 md:grid-cols-4">
              {currentCandidates.length > 0 ? (
                currentCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    onClick={() => handleSelectPlayer(candidate)}
                    className="group relative flex min-h-52.5 cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-800 bg-linear-to-b from-[#181c28] via-[#0d101a] to-[#05060a] p-3 shadow-xl transition duration-200 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-600/20 sm:p-4"
                  >
                    {/* Rating & Position */}
                    <div className="flex w-full shrink-0 items-center justify-between border-b border-slate-800 pb-1.5">
                      <span className="font-['Kodchasan'] text-base font-extrabold text-amber-400 sm:text-xl">
                        {candidate.rating || 85}
                      </span>
                      <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-blue-400 uppercase sm:text-sm">
                        {activeSlot.posCode}
                      </span>
                    </div>

                    {/* Image */}
                    <div className="my-1 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-black/60 transition duration-200 group-hover:scale-105 sm:h-24 sm:w-24">
                      <img
                        src={
                          candidate.image ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            candidate.name,
                          )}&background=0284c7&color=fff`
                        }
                        alt={candidate.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="w-full shrink-0 space-y-0.5 text-center">
                      <h4 className="truncate text-xs font-bold text-white transition group-hover:text-blue-400 sm:text-sm">
                        {candidate.name}
                      </h4>
                      <p className="flex items-center justify-center gap-1 font-['Kodchasan'] text-[11px] text-zinc-400">
                        <span>{candidate.flag || "⚽"}</span>
                        <span>
                          {candidate.country ? candidate.country.slice(0, 3).toUpperCase() : "N/A"}
                        </span>
                      </p>
                    </div>

                    {/* Select Button */}
                    <button className="mt-1 flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-blue-600/30 bg-blue-600/20 py-1.5 font-['Kodchasan'] text-xs font-bold text-blue-400 transition group-hover:bg-blue-600 group-hover:text-white">
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Select</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-sm text-zinc-500 sm:text-base">
                  <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
                  No available candidates found for this position.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface PitchSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
  onSelect: () => void;
  onRemove: () => void;
}

function PitchSlotCard({ slot, player, onSelect, onRemove }: PitchSlotCardProps) {
  if (player) {
    return (
      <div className="group relative w-full transition-all duration-200 hover:scale-[1.03]">
        <button
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 z-30 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white opacity-100 shadow-xl active:scale-95 sm:-top-2 sm:-right-2 sm:h-6 sm:w-6"
          title="Clear Slot"
        >
          <X className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </button>
        <div className="relative flex min-h-36.25 w-full flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-blue-500/60 bg-linear-to-b from-[#181c28] via-[#0b0e17] to-[#040508] p-1.5 text-center shadow-2xl sm:min-h-48.75 sm:rounded-3xl sm:p-3 md:min-h-52.5">
          <div className="flex w-full items-center justify-between border-b border-white/10 pb-0.5 sm:pb-1.5">
            <span className="font-['Kodchasan'] text-xs font-black text-amber-400 sm:text-lg md:text-xl">
              {player.rating || 85}
            </span>
            <span className="font-['Kodchasan'] text-[10px] font-extrabold tracking-wider text-blue-400 uppercase sm:text-xs md:text-sm">
              {slot.posCode}
            </span>
          </div>
          <div className="my-0.5 flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-800 bg-black/70 shadow-inner sm:my-1 sm:h-20 sm:w-20 sm:rounded-2xl md:h-22 md:w-22">
            <img
              src={
                player.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  player.name,
                )}&background=0284c7&color=fff`
              }
              alt={player.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="w-full space-y-0 sm:space-y-1">
            <h5 className="max-w-full truncate text-[10px] leading-tight font-bold text-white sm:text-xs md:text-sm">
              {player.name}
            </h5>
            <p className="flex items-center justify-center gap-1 font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
              <span>{player.flag || "⚽"}</span>
              <span>{player.country ? player.country.slice(0, 3).toUpperCase() : "N/A"}</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={onSelect}
      className="group flex min-h-36.25 w-full cursor-pointer flex-col items-center justify-center space-y-1 rounded-2xl border-2 border-dashed border-slate-800/90 bg-black/50 p-1.5 transition duration-200 hover:border-blue-500 hover:bg-black/80 sm:min-h-48.75 sm:space-y-2 sm:rounded-3xl sm:p-4 md:min-h-52.5"
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-800 bg-slate-900 text-zinc-500 transition group-hover:border-blue-500/40 group-hover:bg-blue-600/20 group-hover:text-blue-400 sm:h-12 sm:w-12">
        <Plus className="h-3.5 w-3.5 sm:h-6 sm:w-6" />
      </div>
      <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-zinc-400 uppercase group-hover:text-white sm:text-base">
        {slot.posCode}
      </span>
      <span className="hidden max-w-full truncate text-[9px] font-light text-zinc-500 group-hover:text-zinc-300 sm:inline sm:text-xs">
        {slot.label}
      </span>
    </button>
  );
}
