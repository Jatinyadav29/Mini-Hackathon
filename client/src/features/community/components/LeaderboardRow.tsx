import { useId } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { ChevronRightIcon } from "lucide-react";
import {
  otherStats,
  scoreLabel,
  scoreUnit,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type LeaderboardSort,
} from "../leaderboard";

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  sort: LeaderboardSort;
  period: LeaderboardPeriod;
  variants: Variants;
}

/**
 * Fourth place down: rank, name and maker, the two stats the board doesn't rank on (from `sm`),
 * and the score it ranks on, set in volt. The whole row links to the squad.
 */
export default function LeaderboardRow({ entry, sort, period, variants }: LeaderboardRowProps) {
  const { squad, rank, score } = entry;
  const nameId = useId();
  const unit = scoreUnit(sort);

  return (
    <motion.li variants={variants} data-tick>
      <article
        aria-labelledby={nameId}
        className="group/row relative grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-3 bg-surface px-3 py-3 outline-offset-2 outline-ring [--cut:10px] chamfer hover:bg-surface-2 has-[a:focus-visible]:outline-2 sm:grid-cols-[3.5rem_minmax(0,1fr)_4.5rem_4.5rem_7rem] sm:px-4"
      >
        <p className="text-center font-display text-3xl leading-none text-dim nums-tabular">
          <span className="sr-only">Rank </span>
          {rank}
        </p>
        <div className="min-w-0">
          <h2 id={nameId} className="min-w-0">
            <Link
              to={`/squad/${squad.id}`}
              className="block truncate font-display text-xl leading-tight font-semibold text-fg outline-none after:absolute after:inset-0 after:content-['']"
            >
              {squad.name}
            </Link>
          </h2>
          <p className="mt-0.5 truncate hud-label text-dim">
            by <span className="text-fg">{squad.owner.name}</span> · {squad.formation}
          </p>
        </div>
        {otherStats(squad, sort).map(({ label, value }) => (
          <p key={label} className="hidden text-right sm:block">
            <span className="block hud-label text-dim">{label}</span>
            <span className="font-display text-2xl text-fg nums-tabular">{value}</span>
          </p>
        ))}
        <p className="flex items-center justify-end gap-1.5 text-right">
          <span>
            <span className="block hud-label text-dim">{scoreLabel(sort, period)}</span>
            <span className="font-display text-2xl text-volt nums-tabular">
              {score}
              {unit && <span className="ml-1 text-base text-dim">{unit}</span>}
            </span>
          </span>
          <ChevronRightIcon
            aria-hidden
            className="size-4 shrink-0 text-dim transition-transform duration-(--dur-fast) ease-swift group-hover/row:translate-x-1 group-hover/row:text-fg motion-reduce:group-hover/row:translate-x-0"
          />
        </p>
      </article>
    </motion.li>
  );
}
