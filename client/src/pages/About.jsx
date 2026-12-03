import React from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  Sparkles,
  ArrowUpRight,
  Layers,
  Zap,
  Code2,
  Terminal,
  Trophy,
  Gamepad2,
} from "lucide-react";

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white pb-20 overflow-x-hidden">
      <header className="border-b border-slate-800/80 bg-[#000000] backdrop-blur-md sticky top-0 z-10 px-4 sm:px-6 py-3.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/draft")}
              className="p-2 sm:p-2.5 bg-white/10 hover:bg-blue-600 hover:text-white text-zinc-300 rounded-xl transition border border-slate-800 cursor-pointer flex items-center justify-center shadow-md active:scale-95"
              title="Return to Pitch"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-['Outfit'] font-semibold text-base sm:text-lg text-white tracking-wide">
              About The Project
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-10 space-y-16 sm:space-y-24">
        <section className="text-center max-w-3xl mx-auto space-y-5 sm:space-y-6">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-['Outfit'] font-semibold tracking-tight text-white leading-[1.15]">
            Frontend developer crafting{" "}
            <span className="text-blue-600">tactical squad</span> experiences
          </h1>

          <p className="text-xs sm:text-base text-zinc-300 font-normal leading-relaxed max-w-2xl mx-auto px-2">
            Built to bring the thrill of EA FC Ultimate Draft directly to the
            web with zero bloat, high performance, and complete offline state
            persistence.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 w-full sm:w-auto">
            <button
              onClick={() => navigate("/draft")}
              className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 hover:bg-blue-400 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl transition cursor-pointer shadow-lg shadow-blue-600/30 active:scale-95 flex items-center justify-center gap-2"
            >
              <Trophy className="w-4 h-4" />
              <span>Enter Tactical Pitch</span>
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 bg-slate-900/90 hover:bg-white text-zinc-300 hover:text-black font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl border border-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>View Source Code</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          <div className="lg:col-span-5 bg-slate-900/30 border border-slate-800 hover:border-slate-400 transition duration-200 ease-in-out rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl relative overflow-hidden">
            <div className="space-y-4">
              <h3 className="text-2xl sm:text-3xl font-['Outfit'] font-semibold text-white">
                I'm <span className="text-blue-600">Jatin Yadav</span>
              </h3>

              <p className="text-sm text-zinc-300 font-normal leading-relaxed">
                A passionate Full-Stack Developer with a heavy focus on
                interactive frontend experiences, high-performance UI
                architecture, and modern state management.
              </p>

              <div className="p-4 rounded-2xl bg-blue-800 border border-white/60 space-y-1">
                <span className="text-[12px] lg:text-[16px] sm:text-[14px] font-['Kodchasan'] font-bold text-white block uppercase">
                  Project Concept
                </span>
                <p className="text-sm text-zinc-300 font-light leading-relaxed">
                  "While playing FC Ultimate Draft, I realized web draft tools
                  needed better fluidity and offline capabilities."
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <a
                href="https://github.com/Jatinyadav29/Mini-Hackathon.git"
                target="_blank"
                rel="noreferrer"
                className="p-3 bg-[#000000] hover:bg-blue-600 text-zinc-300 hover:text-white rounded-xl border border-slate-800 transition cursor-pointer"
                title="GitHub"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>

              <a
                href="https://www.linkedin.com/in/jatinyadav2006?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                target="_blank"
                rel="noreferrer"
                className="p-3 bg-[#000000] hover:bg-blue-600 text-zinc-300 hover:text-white rounded-xl border border-slate-800 transition cursor-pointer"
                title="LinkedIn"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/jy.developer.unleash?igsh=MTZkOWk1bmRyY29tZw=="
                target="_blank"
                rel="noreferrer"
                className="p-3 bg-[#000000] hover:bg-blue-600 text-zinc-300 hover:text-white rounded-xl border border-slate-800 transition cursor-pointer"
                title="Instagram"
              >
                <svg
                  className="w-4 h-4 stroke-current fill-none stroke-2"
                  viewBox="0 0 24 24"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-3 hover:border-blue-600/80 hover:border-2 transition duration-200 ease-in-out">
              <span className="text-4xl sm:text-5xl font-['Outfit'] font-semibold text-blue-600">
                4-3-3
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Tactical Pitch Formation
                </h4>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  Strict slot category matching for LW, ST, RW, MIDs, DEFs, and
                  GK.
                </p>
              </div>
            </div>

            <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-3 hover:border-blue-600/80 hover:border-2 transition duration-200 ease-in-out">
              <span className="text-4xl sm:text-5xl font-['Outfit'] font-semibold text-blue-600">
                100%
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Redux State Persistence
                </h4>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  Automatic sync with localStorage ensures squad data survives
                  page reloads.
                </p>
              </div>
            </div>

            <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-3 hover:border-blue-600/80 hover:border-2 transition duration-200 ease-in-out">
              <span className="text-4xl sm:text-5xl font-['Outfit'] font-semibold text-blue-600">
                FC26
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Inspired Design Vibe
                </h4>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  Clean gaming UI layout tailored specifically for football
                  squad builders.
                </p>
              </div>
            </div>

            <div className="bg-slate-900/30 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between space-y-3 hover:border-blue-600/80 hover:border-2 transition duration-200 ease-in-out">
              <span className="text-4xl sm:text-5xl font-['Outfit'] font-semibold text-blue-600">
                0
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">
                  Backend Dependencies
                </h4>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  Pure client-side state architecture built with React Redux
                  Slices.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-sm font-['Kodchasan'] font-semibold text-blue-600 tracking-wider uppercase">
              Under The Hood
            </span>
            <h2 className="text-2xl sm:text-4xl font-['Outfit'] font-extrabold text-white">
              Application Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            <div className="bg-slate-900/60 border hover:border-slate-400 hover:border-2 transition duration-200 ease-in-out border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/15 border border-blue-600/30 text-blue-600 flex items-center justify-center">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white">
                Redux Slices Breakdown
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 font-medium leading-relaxed">
                <code className="text-blue-400 font-['Kodchasan']">
                  authSlice
                </code>{" "}
                handles session login/logout and user registration, while{" "}
                <code className="text-blue-400 font-['Kodchasan']">
                  draftSlice
                </code>{" "}
                manages candidate filtering, slot additions, squad naming, and
                squad vault deletions.
              </p>
            </div>

            <div className="bg-slate-900/60 border hover:border-slate-400 hover:border-2 transition duration-200 ease-in-out border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-2xl bg-blue-600/15 border border-blue-600/30 text-blue-600 flex items-center justify-center">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-white">
                Protected Routing & Views
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 font-medium leading-relaxed">
                Declarative route protection (
                <code className="text-blue-400 font-['Kodchasan']">
                  ProtectedRoutes
                </code>{" "}
                &{" "}
                <code className="text-blue-400 font-['Kodchasan']">
                  PublicRoutes
                </code>
                ) combined with dynamic URL parameters (
                <code className="text-blue-400 font-['Kodchasan']">
                  /squad/:squadId
                </code>
                ) to render saved tactical lineups.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
