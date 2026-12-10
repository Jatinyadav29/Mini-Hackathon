import { Link } from "react-router";
import { motion } from "motion/react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Match, MatchSide } from "@/types";
import type { Score, Scorer } from "../match";
import BallIcon from "./BallIcon";

interface ScoreboardProps {
  match: Match;
  score: Score;
  /** Under the score: the clock ("67'", "HT") or "Full time". */
  status: string;
  /** Scorer lines under each team (the report; the ticker leaves them out). */
  scorers?: Record<MatchSide, Scorer[]>;
  /** Link the team names to their squads (the report; not mid-ticker). */
  linkTeams?: boolean;
}

/** The two teams either side of the score. Home on the left, as on a TV scoreboard. */
export default function Scoreboard({ match, score, status, scorers, linkTeams }: ScoreboardProps) {
  return (
    <div
      className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3 sm:gap-6"
      aria-label={`${match.home.name} ${score.home}, ${match.away.name} ${score.away}. ${status}`}
      role="group"
    >
      <Team match={match} side="home" scorers={scorers?.home} link={linkTeams} />
      <div className="flex flex-col items-center pt-1">
        <div className="flex items-center gap-2 font-display text-5xl leading-none font-bold text-fg nums-tabular sm:text-7xl">
          <Digit value={score.home} />
          <span className="text-faint">–</span>
          <Digit value={score.away} />
        </div>
        <p className="mt-2 hud-label text-volt">{status}</p>
      </div>
      <Team match={match} side="away" scorers={scorers?.away} link={linkTeams} />
    </div>
  );
}

/** A score digit that pops when it changes (a transform; reduced motion just swaps it). */
function Digit({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      initial={{ scale: value === 0 ? 1 : 1.5, opacity: value === 0 ? 1 : 0.4 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", ...spring.thud }}
      className="inline-block min-w-[0.6em] text-center"
      aria-hidden
    >
      {value}
    </motion.span>
  );
}

function Team({
  match,
  side,
  scorers,
  link,
}: {
  match: Match;
  side: MatchSide;
  scorers?: Scorer[];
  link?: boolean;
}) {
  const team = match[side];
  const home = side === "home";
  const name = link ? (
    <Link
      to={`/squad/${team.squad}`}
      className="underline decoration-transparent underline-offset-4 hover:decoration-brand-bright"
    >
      {team.name}
    </Link>
  ) : (
    team.name
  );
  return (
    <div className={cn("min-w-0", home ? "text-right" : "text-left")}>
      <p className={cn("hud-label", home ? "text-brand-bright" : "text-rank-gold")}>
        {home ? "Home" : "Away"}
      </p>
      <h2 className="mt-1 display-game text-xl leading-tight break-words text-fg sm:text-3xl">
        {name}
      </h2>
      <p className="mt-1 text-xs text-dim sm:text-sm">
        {team.owner?.name ?? "Unknown"} · {team.formation} · OVR{" "}
        <span className="font-semibold text-fg nums-tabular">{team.ovr}</span>
      </p>
      {scorers && scorers.length > 0 && (
        <ul
          className={cn("mt-3 grid gap-1 text-xs text-dim sm:text-sm", home && "justify-items-end")}
          aria-label={`${team.name} scorers`}
        >
          {scorers.map((scorer) => (
            <li key={scorer.name} className="flex items-center gap-1.5">
              <BallIcon className="text-faint" />
              <span>
                <span className="text-fg">{scorer.name}</span> {scorer.minutes.join(", ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
