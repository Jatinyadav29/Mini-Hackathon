import { useNavigate } from "react-router";
import { ArrowLeft, ArrowUpRight, Code2, Terminal, Trophy } from "lucide-react";

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#000000] pb-20 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white">
      <header className="sticky top-0 z-10 border-b border-slate-800/80 bg-[#000000] px-4 py-3.5 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/draft")}
              className="flex cursor-pointer items-center justify-center rounded-xl border border-slate-800 bg-white/10 p-2 text-zinc-300 shadow-md transition-transform hover:bg-blue-600 hover:text-white active:scale-95 sm:p-2.5"
              title="Return to Pitch"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="font-['Outfit'] text-base font-semibold tracking-wide text-white sm:text-lg">
              About The Project
            </h1>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-6 sm:space-y-24 sm:px-6 sm:pt-10 md:px-8">
        <section className="mx-auto max-w-3xl space-y-5 text-center sm:space-y-6">
          <h1 className="font-['Outfit'] text-3xl leading-[1.15] font-semibold tracking-tight text-white sm:text-5xl md:text-6xl">
            Frontend developer crafting <span className="text-blue-600">tactical squad</span>{" "}
            experiences
          </h1>

          <p className="mx-auto max-w-2xl px-2 text-xs leading-relaxed font-normal text-zinc-300 sm:text-base">
            Built to bring the thrill of EA FC Ultimate Draft directly to the web with zero bloat,
            high performance, and complete offline state persistence.
          </p>

          <div className="flex w-full flex-col items-center justify-center gap-3 pt-2 sm:w-auto sm:flex-row">
            <button
              onClick={() => navigate("/draft")}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-3.5 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition-transform hover:bg-blue-400 active:scale-95 sm:w-auto sm:text-sm"
            >
              <Trophy className="h-4 w-4" />
              <span>Enter Tactical Pitch</span>
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 px-6 py-3.5 font-['Kodchasan'] text-xs font-bold text-zinc-300 transition-transform hover:bg-white hover:text-black sm:w-auto sm:text-sm"
            >
              <span>View Source Code</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 items-stretch gap-5 sm:gap-6 lg:grid-cols-12">
          <div className="relative flex flex-col justify-between space-y-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/30 p-6 shadow-xl transition-transform duration-200 ease-in-out hover:border-slate-400 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <h3 className="font-['Outfit'] text-2xl font-semibold text-white sm:text-3xl">
                I'm <span className="text-blue-600">Jatin Yadav</span>
              </h3>

              <p className="text-sm leading-relaxed font-normal text-zinc-300">
                A passionate Full-Stack Developer with a heavy focus on interactive frontend
                experiences, high-performance UI architecture, and modern state management.
              </p>

              <div className="space-y-1 rounded-2xl border border-white/60 bg-blue-800 p-4">
                <span className="block font-['Kodchasan'] text-[12px] font-bold text-white uppercase sm:text-[14px] lg:text-[16px]">
                  Project Concept
                </span>
                <p className="text-sm leading-relaxed font-light text-zinc-300">
                  "While playing FC Ultimate Draft, I realized web draft tools needed better
                  fluidity and offline capabilities."
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-4">
              <a
                href="https://github.com/Jatinyadav29/Mini-Hackathon.git"
                target="_blank"
                rel="noreferrer"
                className="cursor-pointer rounded-xl border border-slate-800 bg-[#000000] p-3 text-zinc-300 transition-transform hover:bg-blue-600 hover:text-white"
                title="GitHub"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              </a>

              <a
                href="https://www.linkedin.com/in/jatinyadav2006?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                target="_blank"
                rel="noreferrer"
                className="cursor-pointer rounded-xl border border-slate-800 bg-[#000000] p-3 text-zinc-300 transition-transform hover:bg-blue-600 hover:text-white"
                title="LinkedIn"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>

              <a
                href="https://www.instagram.com/jy.developer.unleash?igsh=MTZkOWk1bmRyY29tZw=="
                target="_blank"
                rel="noreferrer"
                className="cursor-pointer rounded-xl border border-slate-800 bg-[#000000] p-3 text-zinc-300 transition-transform hover:bg-blue-600 hover:text-white"
                title="Instagram"
              >
                <svg
                  className="h-4 w-4 fill-none stroke-current stroke-2"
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-7">
            <div className="flex flex-col justify-between space-y-3 rounded-3xl border border-slate-800 bg-slate-900/30 p-6 transition-transform duration-200 ease-in-out hover:border-2 hover:border-blue-600/80">
              <span className="font-['Outfit'] text-4xl font-semibold text-blue-600 sm:text-5xl">
                4-3-3
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">Tactical Pitch Formation</h4>
                <p className="mt-1 text-xs font-medium text-zinc-400">
                  Strict slot category matching for LW, ST, RW, MIDs, DEFs, and GK.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-3xl border border-slate-800 bg-slate-900/30 p-6 transition-transform duration-200 ease-in-out hover:border-2 hover:border-blue-600/80">
              <span className="font-['Outfit'] text-4xl font-semibold text-blue-600 sm:text-5xl">
                100%
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">Redux State Persistence</h4>
                <p className="mt-1 text-xs font-medium text-zinc-400">
                  Automatic sync with localStorage ensures squad data survives page reloads.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-3xl border border-slate-800 bg-slate-900/30 p-6 transition-transform duration-200 ease-in-out hover:border-2 hover:border-blue-600/80">
              <span className="font-['Outfit'] text-4xl font-semibold text-blue-600 sm:text-5xl">
                FC26
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">Inspired Design Vibe</h4>
                <p className="mt-1 text-xs font-medium text-zinc-400">
                  Clean gaming UI layout tailored specifically for football squad builders.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-3 rounded-3xl border border-slate-800 bg-slate-900/30 p-6 transition-transform duration-200 ease-in-out hover:border-2 hover:border-blue-600/80">
              <span className="font-['Outfit'] text-4xl font-semibold text-blue-600 sm:text-5xl">
                0
              </span>
              <div>
                <h4 className="text-sm font-semibold text-white">Backend Dependencies</h4>
                <p className="mt-1 text-xs font-medium text-zinc-400">
                  Pure client-side state architecture built with React Redux Slices.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="space-y-2 text-center">
            <span className="font-['Kodchasan'] text-sm font-semibold tracking-wider text-blue-600 uppercase">
              Under The Hood
            </span>
            <h2 className="font-['Outfit'] text-2xl font-extrabold text-white sm:text-4xl">
              Application Architecture
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm transition-transform duration-200 ease-in-out hover:border-2 hover:border-slate-400 sm:p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-600/30 bg-blue-600/15 text-blue-600">
                <Terminal className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white sm:text-xl">
                Redux Slices Breakdown
              </h3>
              <p className="text-xs leading-relaxed font-medium text-zinc-300 sm:text-sm">
                <code className="font-['Kodchasan'] text-blue-400">authSlice</code> handles session
                login/logout and user registration, while{" "}
                <code className="font-['Kodchasan'] text-blue-400">draftSlice</code> manages
                candidate filtering, slot additions, squad naming, and squad vault deletions.
              </p>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm transition-transform duration-200 ease-in-out hover:border-2 hover:border-slate-400 sm:p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-blue-600/30 bg-blue-600/15 text-blue-600">
                <Code2 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white sm:text-xl">
                Protected Routing & Views
              </h3>
              <p className="text-xs leading-relaxed font-medium text-zinc-300 sm:text-sm">
                Declarative route protection (
                <code className="font-['Kodchasan'] text-blue-400">ProtectedRoutes</code> &{" "}
                <code className="font-['Kodchasan'] text-blue-400">PublicRoutes</code>) combined
                with dynamic URL parameters (
                <code className="font-['Kodchasan'] text-blue-400">/squad/:squadId</code>) to render
                saved tactical lineups.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
