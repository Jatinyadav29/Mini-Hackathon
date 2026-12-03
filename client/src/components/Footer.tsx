export default function Footer() {
  return (
    <footer className="relative w-full overflow-hidden border-t border-zinc-900/80 bg-[#0a0a0a] px-6 pt-16 pb-8 select-none md:px-12">
      <div className="mx-auto mb-16 flex max-w-7xl flex-col items-start justify-between gap-8 sm:flex-row sm:items-end md:mb-24">
        <div className="max-w-xs space-y-4">
          <div className="grid h-5 w-5 grid-cols-2 gap-1 opacity-80">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500" />
            <div className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <div className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          </div>

          <p className="font-['Outfit'] text-lg leading-snug font-medium tracking-tight text-zinc-200 md:text-xl">
            Squad Draft - Made By JATIN.
          </p>
        </div>

        <div className="flex items-center gap-10 font-mono text-[16px] font-black uppercase">
          <div>
            <span className="text-blue-500">React</span>
          </div>
          <div>
            <span className="text-purple-500">Redux</span>
          </div>
        </div>
      </div>

      <div className="relative flex w-full items-baseline justify-center border-t border-zinc-900/60 pt-8">
        <h1 className="pointer-events-none bg-linear-to-b from-blue-200 via-blue-400 to-blue-700/30 bg-clip-text text-[12vw] leading-none font-bold tracking-tighter text-transparent uppercase">
          Squad draft
        </h1>
      </div>

      <div className="mx-auto mt-6 flex max-w-7xl flex-col items-center justify-between gap-2 pt-4 font-mono text-[16px] text-zinc-600 sm:flex-row">
        <p>{new Date().getFullYear()} SHERYIANS CODING SCHOOL.</p>
        <p className="tracking-wider">Made By Jatin</p>
      </div>
    </footer>
  );
}
