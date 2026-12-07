import HeroFan from "@/features/marketing/components/HeroFan";
import PitchMarkings from "@/features/marketing/components/PitchMarkings";
import { cn } from "@/lib/utils";
import { AUTH_STEPS } from "../authForm";

const FACE_UP = [false, false, false];

interface AuthArtProps {
  className?: string;
}

/**
 * The left side of the sign-in screen (lg+): a title, the menu's card fan standing on faint pitch
 * markings, and what an account unlocks as three numbered steps. Decorative except the steps.
 */
export default function AuthArt({ className }: AuthArtProps) {
  return (
    <div className={cn("relative", className)}>
      <PitchMarkings className="pointer-events-none absolute inset-x-0 top-[18%] h-[60%] w-full" />
      <p className="relative hud-label text-brand-bright">Squad Draft Studio</p>
      <p
        aria-hidden
        className="relative mt-3 display-game text-6xl leading-[0.9] text-fg [text-shadow:0_4px_24px_rgb(0_0_0/0.5)] xl:text-7xl"
      >
        Your XI
        <br />
        <span className="text-volt">is waiting</span>
      </p>

      <HeroFan
        faceDown={FACE_UP}
        className="relative mx-auto mt-4 w-full max-w-[26rem] drop-shadow-[0_0_28px_rgb(247_201_72/0.22)]"
      />

      <ol className="relative mt-6 grid grid-cols-3 gap-4">
        {AUTH_STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center bg-surface-3 font-display text-lg leading-none font-bold text-fg italic shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:6px] chamfer"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="display-game text-lg leading-tight text-fg">{step.title}</p>
              <p className="mt-0.5 text-sm text-dim">{step.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
