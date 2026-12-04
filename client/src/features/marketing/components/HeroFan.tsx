import PlayerCard from "@/components/cards/PlayerCard";
import { cn } from "@/lib/utils";
import { HERO_FAN } from "../showcase";

/** Where each card sits in the fan, left to right. Widths are % of the fan, so it scales. */
const SLOTS = [
  "left-[21%] top-[56%] z-10 w-[36%] -rotate-10",
  "left-1/2 top-1/2 z-20 w-[44%]",
  "left-[79%] top-[56%] z-10 w-[36%] rotate-10",
];

interface HeroFanProps {
  /** Per card, left to right. The hero timeline turns them over. */
  faceDown: boolean[];
}

/**
 * Three fictional cards fanned out (Crown, Obsidian, Prism), with a light beam behind the star.
 * Nesting, outside in: parallax (scroll) → float (idle) → slot (layout) → deal → flip → card,
 * so every GSAP tween owns its own element's transform and none fight the CSS rotation.
 */
export default function HeroFan({ faceDown }: HeroFanProps) {
  return (
    <div
      data-hero-parallax
      className="relative mx-auto w-full max-w-[22rem] sm:max-w-[28rem] lg:max-w-[34rem]"
    >
      <div data-hero-float className="relative aspect-[6/5]">
        <div
          data-hero-beam
          aria-hidden
          className="absolute top-[-15%] left-1/2 h-[130%] w-[46%] origin-bottom -translate-x-1/2 bg-[linear-gradient(to_top,transparent,rgb(107_151_255/0.28)_40%,rgb(107_151_255/0.08)_80%,transparent)] blur-xl"
        />
        <div
          data-hero-burst
          aria-hidden
          className="absolute top-1/2 left-1/2 aspect-square w-[85%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(214_178_94/0.45),rgb(214_178_94/0.12)_55%,transparent)] opacity-60"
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
        className="mx-auto -mt-2 h-6 w-3/4 rounded-[50%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.6),transparent)]"
      />
    </div>
  );
}
