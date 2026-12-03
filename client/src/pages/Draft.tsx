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
          Object.values(activeDraft).reduce(
            (sum, p) => sum + (p.rating || 80),
            0,
          ) / draftedCount,
        )
      : 0;

  const currentCandidates = activeSlot
    ? playerPool.filter(
        (p) =>
          p.position === activeSlot.category && !lockedPlayerIds.includes(p.id),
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
    <div className="min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white pb-24 px-3 sm:px-6 md:px-8 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-4 sm:p-6 backdrop-blur-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 sm:gap-6 shadow-2xl">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-['Kodchasan'] font-semibold text-blue-500 uppercase tracking-wider block">
              Squad Title
            </label>
            <input
              type="text"
              value={squadName}
              onChange={(e) => dispatch(setSquadName(e.target.value))}
              placeholder="My World Cup XI"
              className="w-full bg-black/80 border border-slate-800 rounded-2xl px-4 py-2.5 text-base sm:text-lg font-semibold text-white focus:outline-none focus:border-blue-600 transition"
            />
          </div>

          <div className="flex items-center gap-3 sm:gap-4 justify-between sm:justify-start">
            <div className="bg-black/80 border border-slate-800/80 px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl text-center flex-1 sm:flex-initial">
              <span className="text-[11px] sm:text-xs text-zinc-400 font-['Kodchasan'] block">
                Drafted
              </span>
              <span className="text-base sm:text-xl font-bold font-['Kodchasan'] text-blue-500">
                {draftedCount} / 11
              </span>
            </div>
            <div className="bg-black/80 border border-slate-800/80 px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl text-center flex-1 sm:flex-initial">
              <span className="text-[11px] sm:text-xs text-zinc-400 font-['Kodchasan'] block">
                Avg Rating
              </span>
              <span className="text-base sm:text-xl font-bold font-['Kodchasan'] text-amber-400">
                {totalRating > 0 ? totalRating : "--"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleSaveSquad}
              disabled={draftedCount < 11}
              className="flex-1 sm:flex-none px-5 sm:px-7 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl transition cursor-pointer shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              <span>Save Squad</span>
            </button>
            <button
              onClick={() => dispatch(resetDraft())}
              className="px-3.5 py-3 bg-slate-900 hover:bg-slate-800 text-zinc-300 font-['Kodchasan'] font-semibold text-xs sm:text-sm rounded-2xl border border-slate-800 transition cursor-pointer flex items-center justify-center gap-1.5 active:scale-95"
              title="Reset Pitch"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>

        <div className="bg-linear-to-b from-[#051a11] via-[#020e08] to-[#000000] border border-emerald-900/50 rounded-3xl p-3 sm:p-6 md:p-8 lg:p-10 relative overflow-hidden shadow-2xl min-h-170 sm:min-h-195 md:min-h-210 flex flex-col justify-between">
          <div className="absolute inset-2 sm:inset-4 border-2 border-emerald-500/10 rounded-2xl pointer-events-none" />
          <div className="absolute top-1/2 left-0 right-0 border-t border-emerald-500/10 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-32 sm:w-48 sm:h-48 md:w-56 md:h-56 border border-emerald-500/10 rounded-full pointer-events-none" />
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-48 sm:w-64 md:w-80 h-20 sm:h-28 md:h-32 border-b border-x border-emerald-500/10 rounded-b-2xl pointer-events-none" />
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-48 sm:w-64 md:w-80 h-20 sm:h-28 md:h-32 border-t border-x border-emerald-500/10 rounded-t-2xl pointer-events-none" />

          <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-8 relative z-10 my-2 sm:my-4 max-w-4xl mx-auto w-full">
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

          <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-8 relative z-10 my-2 sm:my-4 max-w-4xl mx-auto w-full">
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

          <div className="grid grid-cols-4 gap-1.5 sm:gap-3 md:gap-5 lg:gap-6 relative z-10 my-2 sm:my-4 max-w-5xl mx-auto w-full">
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

          <div className="flex justify-center relative z-10 my-2 sm:my-4 max-w-xs mx-auto w-full">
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
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-[#0a0d14] border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[85vh] overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-center bg-black/60 shrink-0">
              <div>
                <h3 className="font-bold text-lg sm:text-xl text-white">
                  Draft Candidate
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 font-['Kodchasan']">
                  Position:{" "}
                  <span className="text-blue-500 font-semibold">
                    {activeSlot.label} ({activeSlot.posCode})
                  </span>
                </p>
              </div>
              <button
                onClick={() => setActiveSlot(null)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl bg-slate-900 border border-slate-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 auto-rows-max gap-3 sm:gap-5 flex-1 scrollbar-thin scrollbar-thumb-slate-700">
              {currentCandidates.length > 0 ? (
                currentCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    onClick={() => handleSelectPlayer(candidate)}
                    className="bg-linear-to-b from-[#181c28] via-[#0d101a] to-[#05060a] border border-slate-800 hover:border-blue-500 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-between min-h-52.5 shadow-xl hover:shadow-2xl hover:shadow-blue-600/20 transition duration-200 cursor-pointer group relative overflow-hidden"
                  >
                    {/* Rating & Position */}
                    <div className="w-full flex items-center justify-between border-b border-slate-800 pb-1.5 shrink-0">
                      <span className="text-base sm:text-xl font-['Kodchasan'] font-extrabold text-amber-400">
                        {candidate.rating || 85}
                      </span>
                      <span className="text-xs sm:text-sm font-['Kodchasan'] font-bold text-blue-400 uppercase tracking-wider">
                        {activeSlot.posCode}
                      </span>
                    </div>

                    {/* Image */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-black/60 border border-slate-800 overflow-hidden my-1 flex items-center justify-center shrink-0 group-hover:scale-105 transition duration-200">
                      <img
                        src={
                          candidate.image ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            candidate.name,
                          )}&background=0284c7&color=fff`
                        }
                        alt={candidate.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="w-full text-center space-y-0.5 shrink-0">
                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-blue-400 transition truncate">
                        {candidate.name}
                      </h4>
                      <p className="text-[11px] text-zinc-400 font-['Kodchasan'] flex items-center justify-center gap-1">
                        <span>{candidate.flag || "⚽"}</span>
                        <span>
                          {candidate.country
                            ? candidate.country.slice(0, 3).toUpperCase()
                            : "N/A"}
                        </span>
                      </p>
                    </div>

                    {/* Select Button */}
                    <button className="w-full py-1.5 bg-blue-600/20 group-hover:bg-blue-600 text-blue-400 group-hover:text-white font-['Kodchasan'] font-bold text-xs rounded-xl border border-blue-600/30 transition flex items-center justify-center gap-1.5 mt-1 shrink-0">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Select</span>
                    </button>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-zinc-500 text-sm sm:text-base">
                  <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-zinc-600" />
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
      <div className="relative group transition-all duration-200 hover:scale-[1.03] w-full">
        <button
          onClick={onRemove}
          className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 w-5 h-5 sm:w-6 sm:h-6 bg-red-600 text-white rounded-full flex items-center justify-center shadow-xl cursor-pointer z-30 active:scale-95 opacity-100"
          title="Clear Slot"
        >
          <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </button>
        <div className="bg-linear-to-b from-[#181c28] via-[#0b0e17] to-[#040508] border-2 border-blue-500/60 rounded-2xl sm:rounded-3xl p-1.5 sm:p-3 flex flex-col items-center justify-between shadow-2xl relative overflow-hidden text-center min-h-36.25 sm:min-h-48.75 md:min-h-52.5 w-full">
          <div className="w-full flex items-center justify-between border-b border-white/10 pb-0.5 sm:pb-1.5">
            <span className="text-xs sm:text-lg md:text-xl font-['Kodchasan'] font-black text-amber-400">
              {player.rating || 85}
            </span>
            <span className="text-[10px] sm:text-xs md:text-sm font-['Kodchasan'] font-extrabold text-blue-400 uppercase tracking-wider">
              {slot.posCode}
            </span>
          </div>
          <div className="w-12 h-12 sm:w-20 sm:h-20 md:w-22 md:h-22 rounded-xl sm:rounded-2xl bg-black/70 border border-slate-800 overflow-hidden my-0.5 sm:my-1 flex items-center justify-center shrink-0 shadow-inner">
            <img
              src={
                player.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  player.name,
                )}&background=0284c7&color=fff`
              }
              alt={player.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="w-full space-y-0 sm:space-y-1">
            <h5 className="text-[10px] sm:text-xs md:text-sm font-bold text-white truncate max-w-full leading-tight">
              {player.name}
            </h5>
            <p className="text-[9px] sm:text-xs font-['Kodchasan'] text-zinc-400 font-semibold tracking-wide flex items-center justify-center gap-1">
              <span>{player.flag || "⚽"}</span>
              <span>
                {player.country
                  ? player.country.slice(0, 3).toUpperCase()
                  : "N/A"}
              </span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={onSelect}
      className="w-full border-2 border-dashed border-slate-800/90 hover:border-blue-500 bg-black/50 hover:bg-black/80 rounded-2xl sm:rounded-3xl p-1.5 sm:p-4 flex flex-col items-center justify-center transition duration-200 cursor-pointer group min-h-36.25 sm:min-h-48.75 md:min-h-52.5 space-y-1 sm:space-y-2"
    >
      <div className="w-7 h-7 sm:w-12 sm:h-12 rounded-full bg-slate-900 group-hover:bg-blue-600/20 text-zinc-500 group-hover:text-blue-400 border border-slate-800 group-hover:border-blue-500/40 flex items-center justify-center transition">
        <Plus className="w-3.5 h-3.5 sm:w-6 sm:h-6" />
      </div>
      <span className="text-xs sm:text-base font-['Kodchasan'] font-bold text-zinc-400 group-hover:text-white uppercase tracking-wider">
        {slot.posCode}
      </span>
      <span className="text-[9px] sm:text-xs text-zinc-500 group-hover:text-zinc-300 font-light truncate max-w-full hidden sm:inline">
        {slot.label}
      </span>
    </button>
  );
}
