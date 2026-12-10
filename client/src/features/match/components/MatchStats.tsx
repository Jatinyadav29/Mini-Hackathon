import { HudPanel } from "@/components/ui/HudPanel";
import type { Match } from "@/types";
import { statRows } from "../match";

/**
 * Team stats as head-to-head bars: home's share grows left from the middle in brand, away's
 * right in gold. Bars are scaled (transform), so they snap under reduced motion like meters.
 */
export default function MatchStats({ match }: { match: Match }) {
  return (
    <HudPanel title="Match stats" titleAs="h2" tone="brand">
      <dl className="grid gap-4">
        {statRows(match).map((row) => (
          <div key={row.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <dd className="font-display text-lg leading-none font-bold text-fg nums-tabular">
                <span className="sr-only">{match.home.name}: </span>
                {row.home}
              </dd>
              <dt className="hud-label text-dim">{row.label}</dt>
              <dd className="font-display text-lg leading-none font-bold text-fg nums-tabular">
                <span className="sr-only">{match.away.name}: </span>
                {row.away}
              </dd>
            </div>
            <div aria-hidden className="mt-1.5 flex h-1.5 gap-1">
              <div className="flex-1 overflow-hidden rounded-l-full bg-sunken">
                <div
                  className="h-full origin-right bg-brand-bright"
                  style={{ transform: `scaleX(${row.share})` }}
                />
              </div>
              <div className="flex-1 overflow-hidden rounded-r-full bg-sunken">
                <div
                  className="h-full origin-left bg-rank-gold"
                  style={{ transform: `scaleX(${1 - row.share})` }}
                />
              </div>
            </div>
          </div>
        ))}
      </dl>
    </HudPanel>
  );
}
