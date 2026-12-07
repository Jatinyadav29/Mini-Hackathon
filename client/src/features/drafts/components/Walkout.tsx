import { flagEmoji } from "@/lib/player";
import type { Player } from "@/types";

interface WalkoutProps {
  player: Player;
  /** The card's index in the pack; PackReveal's timeline targets `[data-walkout=index]`. */
  index: number;
}

/**
 * The 90+ build-up before the card turns: the stage dims, a beam in the elite rank colour rises,
 * two light streaks draw across, the nation's flag lands, then the nation and position and club
 * chips. Hidden until PackReveal's timeline shows it; this component is markup only.
 * Decorative: the card itself carries the accessible name.
 */
export default function Walkout({ player, index }: WalkoutProps) {
  return (
    <div
      data-walkout={index}
      aria-hidden
      className="pointer-events-none invisible fixed inset-0 z-20 flex items-center justify-center opacity-0"
    >
      <div className="absolute inset-0 bg-bg/95" />
      <div
        data-beam
        className="absolute bottom-0 left-1/2 h-full w-[min(46vw,18rem)] origin-bottom -translate-x-1/2 bg-[linear-gradient(to_top,rgb(63_224_255/0.5),rgb(63_224_255/0.16)_55%,transparent)] blur-2xl"
      />
      <span
        data-streak
        className="absolute top-[44%] left-0 h-px w-full origin-left bg-linear-to-r from-transparent via-rank-elite to-transparent shadow-[0_0_14px_var(--rank-elite)]"
      />
      <span
        data-streak
        className="absolute top-[62%] left-0 h-px w-full origin-right bg-linear-to-r from-transparent via-volt/80 to-transparent"
      />
      <div className="relative space-y-4 text-center">
        <div
          data-flag
          className="text-[min(32vw,9rem)] leading-none drop-shadow-[0_0_24px_rgb(63_224_255/0.55)]"
        >
          {flagEmoji(player)}
        </div>
        <div data-walkout-info className="space-y-3">
          <p className="display-game text-5xl leading-none text-fg sm:text-6xl">{player.nation}</p>
          <div className="flex items-center justify-center gap-2">
            <span className="bg-rank-elite px-2.5 py-1 font-display text-base leading-none font-bold text-(--rank-elite-ink) italic [--cut:6px] chamfer">
              {player.positions[0]}
            </span>
            <span className="bg-surface-3 px-2.5 py-1 hud-label text-fg [--cut:6px] chamfer">
              {player.club}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
