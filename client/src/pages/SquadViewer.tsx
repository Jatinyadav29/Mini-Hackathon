import { useParams, useNavigate } from "react-router";
import { useAppSelector } from "@/app/hooks";
import { ArrowLeft, ShieldAlert, Calendar } from "lucide-react";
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

export default function SquadViewer() {
  const { squadId } = useParams<{ squadId: string }>();
  const navigate = useNavigate();

  const savedSquads = useAppSelector((state) => state.draft.savedSquads);
  const squad = savedSquads.find((s) => s.id === squadId);

  if (!squad) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex flex-col items-center justify-center p-4 font-['Outfit'] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold">Squad Not Found</h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            The requested squad was deleted or does not exist.
          </p>
        </div>
        <button
          onClick={() => navigate("/collection")}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl transition cursor-pointer active:scale-95"
        >
          Return to Collection
        </button>
      </div>
    );
  }

  const playersList = Object.values(squad.players || {});
  const avgRating =
    playersList.length > 0
      ? Math.round(
          playersList.reduce((sum, p) => sum + (p.rating || 80), 0) /
            playersList.length,
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white pb-24 px-3 sm:px-6 md:px-8 pt-4 sm:pt-6">
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-4 sm:p-6 backdrop-blur-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-2xl">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={() => navigate("/collection")}
              className="p-2.5 sm:p-3 bg-slate-900 hover:bg-blue-600 hover:text-white text-zinc-300 rounded-2xl transition border border-slate-800 cursor-pointer flex items-center justify-center shrink-0 active:scale-95"
              title="Back to Vault"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="space-y-1 min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold text-white truncate">
                {squad.name}
              </h1>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-['Kodchasan'] text-zinc-400 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                  {squad.createdAt}
                </span>
                <span>•</span>
                <span className="text-blue-400 font-semibold">
                  {squad.formation} Formation
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="bg-black/80 border border-slate-800/80 px-4 sm:px-6 py-2 sm:py-2.5 rounded-2xl text-center">
              <span className="text-[11px] sm:text-xs text-zinc-400 font-['Kodchasan'] block">
                Average OVR
              </span>
              <span className="text-base sm:text-xl font-bold font-['Kodchasan'] text-amber-400">
                {avgRating}
              </span>
            </div>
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
              <ViewSlotCard
                key={slot.id}
                slot={slot}
                player={squad.players?.[slot.id]}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6 lg:gap-8 relative z-10 my-2 sm:my-4 max-w-4xl mx-auto w-full">
            {PITCH_SLOTS.filter((s) => s.row === "MID").map((slot) => (
              <ViewSlotCard
                key={slot.id}
                slot={slot}
                player={squad.players?.[slot.id]}
              />
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-3 md:gap-5 lg:gap-6 relative z-10 my-2 sm:my-4 max-w-5xl mx-auto w-full">
            {PITCH_SLOTS.filter((s) => s.row === "DEF").map((slot) => (
              <ViewSlotCard
                key={slot.id}
                slot={slot}
                player={squad.players?.[slot.id]}
              />
            ))}
          </div>

          <div className="flex justify-center relative z-10 my-2 sm:my-4 max-w-xs mx-auto w-full">
            <div className="w-1/3 sm:w-44 md:w-48">
              {PITCH_SLOTS.filter((s) => s.row === "GK").map((slot) => (
                <ViewSlotCard
                  key={slot.id}
                  slot={slot}
                  player={squad.players?.[slot.id]}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ViewSlotCardProps {
  slot: PitchSlot;
  player: Player | undefined;
}

function ViewSlotCard({ slot, player }: ViewSlotCardProps) {
  if (!player) {
    return (
      <div className="w-full border-2 border-dashed border-slate-800/80 bg-black/40 rounded-2xl sm:rounded-3xl p-1.5 sm:p-4 flex flex-col items-center justify-center min-h-36.25 sm:min-h-48.75 md:min-h-52.5">
        <span className="text-xs sm:text-base font-['Kodchasan'] font-bold text-zinc-600 uppercase tracking-wider">
          {slot.posCode}
        </span>
        <span className="text-[9px] sm:text-xs text-zinc-600 font-light truncate max-w-full hidden sm:inline">
          Empty
        </span>
      </div>
    );
  }

  return (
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
        <p className="text-[9px] sm:text-xs font-['Kodchasan'] text-zinc-400 font-semibold tracking-wide">
          {player.country ? player.country.slice(0, 3).toUpperCase() : "N/A"}
        </p>
      </div>
    </div>
  );
}
