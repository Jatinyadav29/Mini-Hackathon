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
      <div className="flex min-h-screen flex-col items-center justify-center space-y-4 bg-[#000000] p-4 font-['Outfit'] text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-bold">Squad Not Found</h2>
          <p className="text-xs text-zinc-400 sm:text-sm">
            The requested squad was deleted or does not exist.
          </p>
        </div>
        <button
          onClick={() => navigate("/collection")}
          className="cursor-pointer rounded-2xl bg-blue-600 px-6 py-2.5 font-['Kodchasan'] text-xs font-bold text-white transition hover:bg-blue-500 active:scale-95 sm:text-sm"
        >
          Return to Collection
        </button>
      </div>
    );
  }

  const playersList = Object.values(squad.players || {});
  const avgRating =
    playersList.length > 0
      ? Math.round(playersList.reduce((sum, p) => sum + (p.rating || 80), 0) / playersList.length)
      : 0;

  return (
    <div className="min-h-screen bg-[#000000] px-3 pt-4 pb-24 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:px-6 sm:pt-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-6 md:space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-4 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center sm:p-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              onClick={() => navigate("/collection")}
              className="flex shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-2.5 text-zinc-300 transition hover:bg-blue-600 hover:text-white active:scale-95 sm:p-3"
              title="Back to Vault"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <div className="min-w-0 space-y-1">
              <h1 className="truncate text-xl font-bold text-white sm:text-3xl">{squad.name}</h1>
              <div className="flex flex-wrap items-center gap-2 font-['Kodchasan'] text-xs text-zinc-400 sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-blue-500" />
                  {squad.createdAt}
                </span>
                <span>•</span>
                <span className="font-semibold text-blue-400">{squad.formation} Formation</span>
              </div>
            </div>
          </div>

          <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
            <div className="rounded-2xl border border-slate-800/80 bg-black/80 px-4 py-2 text-center sm:px-6 sm:py-2.5">
              <span className="block font-['Kodchasan'] text-[11px] text-zinc-400 sm:text-xs">
                Average OVR
              </span>
              <span className="font-['Kodchasan'] text-base font-bold text-amber-400 sm:text-xl">
                {avgRating}
              </span>
            </div>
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
              <ViewSlotCard key={slot.id} slot={slot} player={squad.players?.[slot.id]} />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 grid w-full max-w-4xl grid-cols-3 gap-2 sm:my-4 sm:gap-4 md:gap-6 lg:gap-8">
            {PITCH_SLOTS.filter((s) => s.row === "MID").map((slot) => (
              <ViewSlotCard key={slot.id} slot={slot} player={squad.players?.[slot.id]} />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 grid w-full max-w-5xl grid-cols-4 gap-1.5 sm:my-4 sm:gap-3 md:gap-5 lg:gap-6">
            {PITCH_SLOTS.filter((s) => s.row === "DEF").map((slot) => (
              <ViewSlotCard key={slot.id} slot={slot} player={squad.players?.[slot.id]} />
            ))}
          </div>

          <div className="relative z-10 mx-auto my-2 flex w-full max-w-xs justify-center sm:my-4">
            <div className="w-1/3 sm:w-44 md:w-48">
              {PITCH_SLOTS.filter((s) => s.row === "GK").map((slot) => (
                <ViewSlotCard key={slot.id} slot={slot} player={squad.players?.[slot.id]} />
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
      <div className="flex min-h-36.25 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800/80 bg-black/40 p-1.5 sm:min-h-48.75 sm:rounded-3xl sm:p-4 md:min-h-52.5">
        <span className="font-['Kodchasan'] text-xs font-bold tracking-wider text-zinc-600 uppercase sm:text-base">
          {slot.posCode}
        </span>
        <span className="hidden max-w-full truncate text-[9px] font-light text-zinc-600 sm:inline sm:text-xs">
          Empty
        </span>
      </div>
    );
  }

  return (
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
        <p className="font-['Kodchasan'] text-[9px] font-semibold tracking-wide text-zinc-400 sm:text-xs">
          {player.country ? player.country.slice(0, 3).toUpperCase() : "N/A"}
        </p>
      </div>
    </div>
  );
}
