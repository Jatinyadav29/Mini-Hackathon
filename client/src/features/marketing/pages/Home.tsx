import { useNavigate } from "react-router";
import { useAppSelector } from "@/app/hooks";
import { Compass, ArrowRight } from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const currentUser = useAppSelector((state) => state.auth.currentUser);

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#000000] font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/19449.jpg"
          alt="Stadium Background"
          className="h-full w-full object-cover opacity-30 brightness-100 filter"
        />
        <div className="absolute inset-0" />
      </div>

      <main className="relative z-10 mx-auto flex max-w-6xl flex-1 flex-col items-center justify-center space-y-8 px-4 pt-8 pb-16 text-center sm:space-y-12 sm:px-6 sm:pt-16 md:px-8">
        <div className="mx-auto max-w-4xl space-y-4">
          <h1 className="text-3xl leading-[1.15] font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Build & Manage Your Ultimate{" "}
            <span className="block text-blue-600 sm:inline">Dream XI</span>
          </h1>
          <p className="mx-auto max-w-2xl px-2 text-xs leading-relaxed font-normal text-zinc-300 sm:text-base md:text-lg">
            Draft top international stars into custom 4-3-3 tactical line-ups, analyze squad
            ratings, and save complete team rosters directly in state.
          </p>
        </div>

        <div className="flex w-full flex-col items-center justify-center gap-3 pt-2 sm:w-auto sm:flex-row sm:gap-4">
          {currentUser ? (
            <button
              onClick={() => navigate("/draft")}
              className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-blue-600 px-8 py-4 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 sm:w-auto sm:text-sm md:text-base"
            >
              <Compass className="h-5 w-5" />
              <span>Enter Tactical Pitch</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-blue-600 px-8 py-4 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 sm:w-auto sm:text-sm md:text-base"
              >
                <span>Sign In to Draft</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => navigate("/register")}
                className="w-full cursor-pointer rounded-2xl border border-slate-800 bg-slate-900/80 px-8 py-4 font-['Kodchasan'] text-xs font-semibold text-zinc-300 transition hover:bg-slate-800 hover:text-white active:scale-95 sm:w-auto sm:text-sm md:text-base"
              >
                Create Account
              </button>
            </>
          )}
        </div>

        <div className="grid w-full grid-cols-1 gap-4 pt-8 text-left sm:grid-cols-2 sm:gap-6 sm:pt-12 lg:grid-cols-3">
          <div className="group space-y-3 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md transition duration-200 hover:border-blue-600/50">
            <h2 className="text-base font-bold text-white transition group-hover:text-blue-400 sm:text-lg">
              4-3-3 Tactical Pitch
            </h2>
            <p className="text-xs leading-relaxed font-normal text-zinc-400 sm:text-sm">
              Position-by-position player drafting with dynamic squad rating calculations and
              instant selection filters.
            </p>
          </div>

          <div className="group space-y-3 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md transition duration-200 hover:border-blue-600/50">
            <h2 className="text-base font-bold text-white transition group-hover:text-blue-400 sm:text-lg">
              Squad Collections
            </h2>
            <p className="text-xs leading-relaxed font-normal text-zinc-400 sm:text-sm">
              Save multiple custom squads into your personal vault and review complete pitch
              formations anytime.
            </p>
          </div>

          <div className="group space-y-3 rounded-3xl border border-slate-800 bg-slate-900/40 p-6 shadow-xl backdrop-blur-md transition duration-200 hover:border-blue-600/50 sm:col-span-2 lg:col-span-1">
            <h2 className="text-base font-bold text-white transition group-hover:text-blue-400 sm:text-lg">
              Offline Local Sync
            </h2>
            <p className="text-xs leading-relaxed font-normal text-zinc-400 sm:text-sm">
              State persistence powered by Redux subscription and localStorage to retain all squad
              memory across reloads.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
