import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FastForwardIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { playCue } from "@/features/sound/engine";
import { duration, ease } from "@/lib/motion";
import type { Match } from "@/types";
import { HALF_TIME, linesUpTo, MATCH_MINUTES, tickerDelay, tickerLines } from "../match";
import Scoreboard from "./Scoreboard";
import TickerLineItem from "./TickerLineItem";

/** How long full time stays up before the report takes over. */
const FULL_TIME_HOLD_MS = 1600;

interface MatchTickerProps {
  match: Match;
  /** Full time was reached (and held), or Skip was pressed. */
  onDone: () => void;
}

/**
 * The match played out as a fast ticker: the clock runs 0 → 90, resting on goals and at half
 * time, the commentary stacks up newest first, and the score pops on each goal. Whistles at
 * kick-off, half time and full time, a cheer on goals (when sound is on). Skip goes straight to
 * the report. Only shown right after kick-off, never under reduced motion.
 */
export default function MatchTicker({ match, onDone }: MatchTickerProps) {
  const lines = useMemo(() => tickerLines(match), [match]);
  const [minute, setMinute] = useState(0);
  const shown = linesUpTo(lines, minute);
  const latest = shown.at(-1)!;
  const heard = useRef(new Set<string>());

  useEffect(() => {
    if (minute >= MATCH_MINUTES) {
      const timer = setTimeout(onDone, FULL_TIME_HOLD_MS);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setMinute((m) => m + 1), tickerDelay(lines, minute));
    return () => clearTimeout(timer);
  }, [minute, lines, onDone]);

  // One cue per new line: whistles for kick-off / half time / full time, a cheer for a goal.
  useEffect(() => {
    for (const line of shown) {
      if (heard.current.has(line.key)) continue;
      heard.current.add(line.key);
      if (line.kind === "goal") playCue("goal");
      else if (line.kind === "kickoff" || line.kind === "half" || line.kind === "full") {
        playCue("whistle");
      }
    }
  }, [shown]);

  const status =
    minute >= MATCH_MINUTES
      ? "Full time"
      : minute === HALF_TIME && shown.some((l) => l.kind === "half")
        ? "Half time"
        : `${minute}'`;
  const goals = shown.filter((l) => l.kind === "goal" || l.kind === "full");

  return (
    <div className="grid gap-5">
      <HudPanel feature tone="volt" pad="lg">
        <Scoreboard match={match} score={latest.score} status={status} />
        {/* Progress through the 90 minutes: a transform, not a width. */}
        <div className="mt-6 h-1 overflow-hidden rounded-full bg-sunken" aria-hidden>
          <div
            className="h-full origin-left bg-volt shadow-[0_0_10px_var(--volt)] transition-transform duration-(--dur-base) ease-linear"
            style={{ transform: `scaleX(${minute / MATCH_MINUTES})` }}
          />
        </div>
        <div className="mt-4 flex justify-end">
          <Button variant="secondary" onClick={onDone}>
            <FastForwardIcon data-icon="inline-start" aria-hidden />
            Skip to report
          </Button>
        </div>
      </HudPanel>

      <HudPanel title="Live" titleAs="h2" tone="danger" meta={`${minute}'`}>
        <ol className="grid max-h-[26rem] gap-1.5 overflow-y-auto pr-1" aria-label="Commentary">
          <AnimatePresence initial={false}>
            {[...shown].reverse().map((line) => (
              <motion.li
                key={line.key}
                layout="position"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: duration.base, ease: ease.glide }}
              >
                <TickerLineItem line={line} match={match} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ol>
      </HudPanel>

      {/* Screen readers hear goals and full time only, not every shot. */}
      <p className="sr-only" aria-live="polite">
        {goals.at(-1)?.text}
      </p>
    </div>
  );
}
