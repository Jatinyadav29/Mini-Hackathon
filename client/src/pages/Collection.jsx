import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { deleteSquad } from "../Redux/Features/draftSlice";
import {
  FolderKanban,
  Trash2,
  Eye,
  Plus,
  Calendar,
  Trophy,
} from "lucide-react";

export default function Collection() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const savedSquads = useSelector((state) => state.draft.savedSquads);

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white pb-20 px-4 sm:px-6 md:px-8 pt-6 sm:pt-10">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-800/80 pb-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
              Squad Collection
            </h1>
            <p className="text-xs sm:text-sm md:text-base text-zinc-400 font-normal leading-relaxed">
              View your saved line-ups here.
            </p>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto justify-between md:justify-end">
            <span className="text-xs sm:text-sm md:text-base font-['Kodchasan'] font-bold bg-slate-900 border border-slate-800 text-blue-400 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full whitespace-nowrap">
              Squads: {savedSquads.length}
            </span>

            <button
              onClick={() => navigate("/draft")}
              className="px-4 py-2.5 sm:px-6 sm:py-3 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm md:text-base rounded-full transition duration-200 cursor-pointer shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 active:scale-95 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>New Draft</span>
            </button>
          </div>
        </div>

        {savedSquads.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {savedSquads.map((squad) => {
              const playersList = Object.values(squad.players || {});
              const avgRating =
                playersList.length > 0
                  ? Math.round(
                      playersList.reduce(
                        (sum, p) => sum + (p.rating || 80),
                        0,
                      ) / playersList.length,
                    )
                  : 0;

              return (
                <div
                  key={squad.id}
                  className="bg-slate-900/40 border border-slate-800 hover:border-blue-600/60 rounded-3xl p-5 sm:p-6 md:p-8 flex flex-col justify-between space-y-5 sm:space-y-6 transition duration-300 shadow-xl group hover:shadow-2xl hover:shadow-blue-600/10"
                >
                  <div className="space-y-4 sm:space-y-6">
                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-1 min-w-0">
                        <h2 className="font-bold text-lg sm:text-xl md:text-2xl text-white group-hover:text-blue-500 transition duration-200 truncate">
                          {squad.name}
                        </h2>
                        <p className="text-xs sm:text-sm font-['Kodchasan'] text-zinc-400 flex items-center gap-1.5 sm:gap-2">
                          <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>{squad.createdAt}</span>
                          <span>•</span>
                          <span className="text-blue-400 font-semibold">
                            {squad.formation}
                          </span>
                        </p>
                      </div>

                      <div className="bg-blue-600/10 border border-blue-600/30 text-blue-400 font-['Kodchasan'] font-bold text-xs sm:text-sm px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-xl shrink-0">
                        OVR {avgRating}
                      </div>
                    </div>

                    <div className="bg-black/60 border border-slate-800/80 rounded-2xl p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
                      {playersList.slice(0, 6).map((player, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1.5 overflow-hidden bg-slate-900/40 p-1.5 rounded-lg border border-slate-800/40"
                        >
                          <span className="text-xs sm:text-sm shrink-0">
                            {player.flag || "⚽"}
                          </span>
                          <span className="text-xs sm:text-sm font-medium text-zinc-300 truncate">
                            {player.name.split(" ").pop()}
                          </span>
                        </div>
                      ))}
                      {playersList.length > 6 && (
                        <div className="col-span-2 sm:col-span-3 text-xs sm:text-sm text-zinc-400 font-['Kodchasan'] text-center pt-1.5 border-t border-slate-800/60">
                          + {playersList.length - 6} more players
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 sm:pt-6 border-t border-slate-800/80 flex items-center justify-between gap-3">
                    <button
                      onClick={() => navigate(`/squad/${squad.id}`)}
                      className="flex-1 py-2.5 sm:py-3 px-3 sm:px-4 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm md:text-base rounded-full transition cursor-pointer flex items-center justify-center gap-2 active:scale-95 shadow-md"
                    >
                      <Eye className="w-4 h-4" />
                      <span>View Pitch</span>
                    </button>

                    <button
                      onClick={() => dispatch(deleteSquad(squad.id))}
                      className="py-2.5 sm:py-3 px-3 sm:px-4 bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white font-['Kodchasan'] font-semibold text-xs sm:text-sm md:text-base rounded-full border border-red-500/20 transition cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 active:scale-95"
                      title="Delete Squad"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-8 sm:p-12 md:p-16 text-center max-w-xl mx-auto my-8 sm:my-12 space-y-5 sm:space-y-6">
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                No Saved Squads Found
              </h3>
              <p className="text-xs sm:text-sm md:text-base text-zinc-400 leading-relaxed px-2">
                You haven't locked in any tactical line-ups yet. Head to the
                pitch, draft your 11 players, and save your squad to view it
                here.
              </p>
            </div>

            <button
              onClick={() => navigate("/draft")}
              className="px-6 py-3 sm:px-8 sm:py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm md:text-base rounded-full transition duration-200 cursor-pointer shadow-lg shadow-blue-600/30 inline-flex items-center gap-2 active:scale-95"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>Start Drafting Now</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
