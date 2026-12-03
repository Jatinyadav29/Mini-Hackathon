export default function Footer() {
  return (
    <footer className="w-full bg-[#0a0a0a] border-t border-zinc-900/80 overflow-hidden pt-16 pb-8 px-6 md:px-12 relative select-none">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-end gap-8 mb-16 md:mb-24">
        <div className="max-w-xs space-y-4">
          <div className="w-5 h-5 grid grid-cols-2 gap-1 opacity-80">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
            <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          </div>

          <p className="text-zinc-200 text-lg md:text-xl font-['Outfit'] font-medium leading-snug tracking-tight">
            Squad Draft - Made By JATIN.
          </p>
        </div>

        <div className="text-[16px] font-mono font-black uppercase flex items-center gap-10">
          <div>
            <span className="text-blue-500">React</span>
          </div>
          <div>
            <span className="text-purple-500">Redux</span>
          </div>
        </div>
      </div>

      <div className="w-full flex items-baseline justify-center relative pt-8 border-t border-zinc-900/60">
        <h1 className="text-[12vw] leading-none font-bold tracking-tighter text-transparent bg-clip-text bg-linear-to-b from-blue-200 via-blue-400 to-blue-700/30 uppercase pointer-events-none">
          Squad draft
        </h1>
      </div>

      <div className="max-w-7xl mx-auto mt-6 pt-4 flex flex-col sm:flex-row justify-between items-center text-[16px] text-zinc-600 font-mono gap-2">
        <p>{new Date().getFullYear()} SHERYIANS CODING SCHOOL.</p>
        <p className="tracking-wider">Made By Jatin</p>
      </div>
    </footer>
  );
}
