import { useNavigate } from "react-router";
import { Compass, ShieldAlert } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-[#000000] text-slate-100 font-['Outfit'] selection:bg-blue-600 selection:text-white flex items-center justify-center p-4 sm:p-6 overflow-x-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="https://4kwallpapers.com/images/walls/thumbs_2t/19432.jpeg"
          alt="Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#000000]/20 via-[#000000]/60 to-[#000000]" />
      </div>

      <div className="relative z-10 w-full max-w-md border border-white/40 rounded-3xl p-6 sm:p-10 text-center shadow-2xl backdrop-blur-xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-6xl sm:text-7xl font-extrabold text-blue-500 font-['Kodchasan'] tracking-tight">
            404
          </h1>
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Offside! Page Not Found
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 font-normal leading-relaxed">
            The page or tactical route you are looking for doesn't exist or has
            been moved off the pitch.
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-['Kodchasan'] font-bold text-xs sm:text-sm rounded-2xl transition active:scale-95 cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30"
        >
          <Compass className="w-4 h-4" />
          <span>Return to Home</span>
        </button>
      </div>
    </div>
  );
}
