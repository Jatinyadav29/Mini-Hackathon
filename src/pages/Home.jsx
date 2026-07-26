import React from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import {
  Trophy,
  Sparkles,
  Compass,
  ShieldCheck,
  ArrowRight,
  FolderKanban,
} from "lucide-react";

export default function Home() {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.auth.currentUser);

  return (
    <div className="relative min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white flex flex-col justify-between overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/19449.jpg"
          alt="Stadium Background"
          className="w-full h-full object-cover opacity-30 filter brightness-100 "
        />
        <div className="absolute inset-0" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-8 sm:pt-16 pb-16 flex-1 flex flex-col items-center justify-center text-center space-y-8 sm:space-y-12">
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.15]">
            Build & Manage Your Ultimate{" "}
            <span className="text-blue-600 block sm:inline">Dream XI</span>
          </h1>
          <p className="text-xs sm:text-base md:text-lg text-zinc-300 max-w-2xl mx-auto leading-relaxed font-normal px-2">
            Draft top international stars into custom 4-3-3 tactical line-ups,
            analyze squad ratings, and save complete team rosters directly in
            state.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center w-full sm:w-auto pt-2">
          {currentUser ? (
            <button
              onClick={() => navigate("/draft")}
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm md:text-base rounded-2xl transition cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-blue-600/30 active:scale-95"
            >
              <Compass className="w-5 h-5" />
              <span>Enter Tactical Pitch</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate("/login")}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm md:text-base rounded-2xl transition cursor-pointer flex items-center justify-center gap-2.5 shadow-lg shadow-blue-600/30 active:scale-95"
              >
                <span>Sign In to Draft</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto px-8 py-4 bg-slate-900/80 hover:bg-slate-800 text-zinc-300 hover:text-white font-['Kodchasan'] font-semibold text-xs sm:text-sm md:text-base rounded-2xl border border-slate-800 transition cursor-pointer active:scale-95"
              >
                Create Account
              </button>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 pt-8 sm:pt-12 text-left w-full">
          <div className="bg-slate-900/40 border border-slate-800 hover:border-blue-600/50 p-6 rounded-3xl space-y-3 backdrop-blur-md transition duration-200 shadow-xl group">
            <h2 className="font-bold text-base sm:text-lg text-white group-hover:text-blue-400 transition">
              4-3-3 Tactical Pitch
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
              Position-by-position player drafting with dynamic squad rating
              calculations and instant selection filters.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 hover:border-blue-600/50 p-6 rounded-3xl space-y-3 backdrop-blur-md transition duration-200 shadow-xl group">
            <h2 className="font-bold text-base sm:text-lg text-white group-hover:text-blue-400 transition">
              Squad Collections
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
              Save multiple custom squads into your personal vault and review
              complete pitch formations anytime.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 hover:border-blue-600/50 p-6 rounded-3xl space-y-3 backdrop-blur-md transition duration-200 shadow-xl group sm:col-span-2 lg:col-span-1">
            <h2 className="font-bold text-base sm:text-lg text-white group-hover:text-blue-400 transition">
              Offline Local Sync
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
              State persistence powered by Redux subscription and localStorage
              to retain all squad memory across reloads.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
