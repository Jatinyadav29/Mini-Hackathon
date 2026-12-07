import { Badge } from "@/components/ui/badge";
import { flagEmoji } from "@/lib/player";
import type { Player } from "@/types";
import { POSITION_NAMES, topStats } from "../playerDetail";
import ShowcaseCard from "./ShowcaseCard";
import StatRadar from "./StatRadar";

/**
 * The detail sheet's content: showcase card, facts and the stat radar. Loaded lazily with
 * Recharts, so the chart library stays out of the pages' bundles until a drawer opens.
 */
export default function PlayerDetailBody({ player }: { player: Player }) {
  const [primary, ...others] = player.positions;
  const best = topStats(player);

  const facts: [string, React.ReactNode][] = [
    [
      "Nation",
      <>
        <span aria-hidden>{flagEmoji(player)} </span>
        {player.nation}
      </>,
    ],
    ["Club", player.club],
    ["League", player.league],
    ["Price", <span className="font-num nums-tabular">{player.price.toLocaleString()} coins</span>],
  ];

  return (
    <>
      {/* Keyed so a new player gets the entrance again. */}
      <div key={player.id} className="space-y-6">
        <ShowcaseCard player={player} />

        <section aria-label="Positions" className="flex flex-wrap items-center gap-1.5">
          <Badge>
            {primary} · {POSITION_NAMES[primary]}
          </Badge>
          {others.map((position) => (
            <Badge key={position} variant="secondary" title={POSITION_NAMES[position]}>
              {position}
            </Badge>
          ))}
        </section>

        <dl className="grid grid-cols-2 gap-1.5">
          {facts.map(([term, value]) => (
            <div
              key={term}
              className="min-w-0 bg-sunken px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--line)] [--cut:7px] chamfer"
            >
              <dt className="hud-label text-[0.6875rem] text-dim">{term}</dt>
              <dd className="mt-1.5 truncate text-small text-fg">{value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="player-detail-attributes" className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="player-detail-attributes" className="hud-label text-fg">
              Attributes
            </h3>
            <p className="text-caption text-dim">
              Best at{" "}
              <span className="font-semibold text-fg">{best.map((s) => s.label).join(" & ")}</span>
            </p>
          </div>
          <StatRadar player={player} />
        </section>
      </div>
    </>
  );
}
