import { useParams, useNavigate } from "react-router";
import { useAppSelector } from "@/app/hooks";
import { ArrowLeft, ShieldAlert, Calendar } from "lucide-react";
import { averageRating } from "@/lib/squad";
import { PITCH_SLOTS } from "@/features/draft/constants/pitchSlots";
import ViewSlotCard from "../components/ViewSlotCard";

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
  const avgRating = averageRating(playersList);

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
