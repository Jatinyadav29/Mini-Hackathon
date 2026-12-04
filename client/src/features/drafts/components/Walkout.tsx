import { flagEmoji } from "@/lib/player";
import type { Player } from "@/types";

interface WalkoutProps {
  player: Player;
  /** The card's index in the pack; PackReveal's timeline targets `[data-walkout=index]`. */
  index: number;
}

/**
 * The 90+ build-up before the card turns: the screen dims, a beam of light rises, the nation's
 * flag lands, then nation, position and club. Hidden until PackReveal's timeline shows it; this
 * component is markup only. Decorative: the card itself carries the accessible name.
 */
export default function Walkout({ player, index }: WalkoutProps) {
  return (
    <div
      data-walkout={index}
      aria-hidden
      className="pointer-events-none invisible absolute inset-0 z-20 flex items-center justify-center opacity-0"
    >
      <div className="absolute inset-0 bg-bg/90" />
      <div
        data-beam
        className="absolute bottom-0 left-1/2 h-full w-[min(46vw,18rem)] origin-bottom -translate-x-1/2 bg-[linear-gradient(to_top,rgb(107_151_255/0.55),rgb(107_151_255/0.18)_55%,transparent)] blur-2xl"
      />
      <div className="relative space-y-3 text-center">
        <div
          data-flag
          className="text-[min(32vw,9rem)] leading-none drop-shadow-[0_0_24px_rgb(107_151_255/0.6)]"
        >
          {flagEmoji(player)}
        </div>
        <div data-walkout-info className="space-y-1">
          <p className="font-num text-2xl font-bold tracking-[0.2em] text-volt uppercase sm:text-3xl">
            {player.nation}
          </p>
          <p className="text-sm font-semibold tracking-wider text-dim uppercase">
            {player.positions[0]} · {player.club}
          </p>
        </div>
      </div>
    </div>
  );
}
