import PlayerCard from "@/components/cards/PlayerCard";
import { cn } from "@/lib/utils";
import { HERO_FAN } from "../showcase";

/** Where each card sits in the fan, left to right. Widths are % of the fan, so it scales. */
const SLOTS = [
  "left-[22%] top-[57%] z-10 w-[37%] -rotate-12",
  "left-1/2 top-1/2 z-20 w-[45%]",
  "left-[78%] top-[57%] z-10 w-[37%] rotate-12",
];

interface HeroFanProps {
  /** Per card, left to right. The hero timeline turns them over. */
  faceDown: boolean[];
  className?: string;
}

/**
 * Three fictional cards fanned out (Crown, Obsidian, Prism) with a gold glow and a light beam
 * behind the star. Nesting, outside in: float (idle) → slot (layout) → deal → flip → card, so
 * every GSAP tween owns its own element's transform and none fight the CSS rotation.
 */
export default function HeroFan({ faceDown, className }: HeroFanProps) {
  return (
    <div className={cn("relative", className)}>
      <div data-hero-float className="relative aspect-[6/5]">
        <div
          data-hero-beam
          aria-hidden
          className="absolute top-[-20%] left-1/2 h-[135%] w-[46%] origin-bottom -translate-x-1/2 bg-[linear-gradient(to_top,transparent,rgb(111_155_255/0.3)_40%,rgb(111_155_255/0.08)_80%,transparent)] blur-xl"
        />
        <div
          data-hero-burst
          aria-hidden
          className="absolute top-1/2 left-1/2 aspect-square w-[88%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(247_201_72/0.42),rgb(247_201_72/0.1)_55%,transparent)] opacity-60"
        />
        {HERO_FAN.map((player, i) => (
          <div key={player.id} className={cn("@container absolute -translate-1/2", SLOTS[i])}>
            <div data-deal>
              <div data-flip={i}>
                <PlayerCard
                  player={player}
                  size="lg"
                  fluid
                  faceDown={faceDown[i]}
                  // Only the star idles (embers), to stay within the ~2 animated cards budget.
                  ambient={i === 1}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Floor shadow under the fan. */}
      <div
        aria-hidden
        className="mx-auto -mt-3 h-5 w-3/4 rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.65),transparent)]"
      />
    </div>
  );
}
