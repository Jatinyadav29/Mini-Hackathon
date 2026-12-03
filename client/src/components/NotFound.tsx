import { useNavigate } from "react-router";
import { Compass } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#000000] p-4 font-['Outfit'] text-slate-100 selection:bg-blue-600 selection:text-white sm:p-6">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/19432.jpeg"
          alt="Background"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#000000]/20 via-[#000000]/60 to-[#000000]" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-white/40 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-10">
        <div className="space-y-2">
          <h1 className="font-['Kodchasan'] text-6xl font-extrabold tracking-tight text-blue-500 sm:text-7xl">
            404
          </h1>
          <h2 className="text-xl font-bold text-white sm:text-2xl">Offside! Page Not Found</h2>
          <p className="text-xs leading-relaxed font-normal text-zinc-400 sm:text-sm">
            The page or tactical route you are looking for doesn't exist or has been moved off the
            pitch.
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3.5 font-['Kodchasan'] text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-95 sm:text-sm"
        >
          <Compass className="h-4 w-4" />
          <span>Return to Home</span>
        </button>
      </div>
    </div>
  );
}
