import { CountUp } from "@/components/ui/CountUp";
import { HudPanel } from "@/components/ui/HudPanel";
import { Meter } from "@/components/ui/Meter";
import { StatReadout } from "@/components/ui/StatReadout";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { SQUAD_SIZE, type LineRating } from "../squadStats";
import SquadRank from "./SquadRank";

interface SquadHudProps {
  formation: string;
  ovr: number;
  chemistry: number;
  filled: number;
  lines: LineRating[];
  className?: string;
}

/**
 * The builder's squad stats HUD (DESIGN.md side panel): OVR and chemistry readouts, then
 * chemistry and completion meters and a rating meter per line. The screen's feature panel.
 * The squad rank sits on top and plays the Rank up moment; the OVR counts to each new value.
 */
export default function SquadHud({
  formation,
  ovr,
  chemistry,
  filled,
  lines,
  className,
}: SquadHudProps) {
  return (
    <HudPanel
      feature
      tone="volt"
      title="Squad"
      titleAs="h2"
      meta={formation}
      aria-label="Squad stats"
      className={className}
    >
      <SquadRank ovr={ovr} className="mb-4 border-b border-line pb-4" />
      <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">
        <StatReadout label="OVR" value={ovr > 0 ? <CountUp value={ovr} /> : "--"} tone="gold" />
        <StatReadout
          label="Chemistry"
          value={<span data-testid="chemistry-total">{chemistry}</span>}
          unit={`/ ${MAX_SQUAD_CHEMISTRY}`}
          tone="volt"
        />
        <StatReadout
          label="Players"
          value={filled}
          unit={`/ ${SQUAD_SIZE}`}
          className="lg:hidden"
        />
      </div>

      <div className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-1">
        <Meter
          label="Chemistry"
          value={chemistry}
          max={MAX_SQUAD_CHEMISTRY}
          tone="chem"
          segments={SQUAD_SIZE}
          size="sm"
        />
        <Meter
          label="Complete"
          value={filled}
          max={SQUAD_SIZE}
          tone="volt"
          segments={SQUAD_SIZE}
          size="sm"
        />
      </div>

      <div
        className="mt-4 grid grid-cols-3 gap-3 lg:grid-cols-1 lg:gap-4"
        aria-label="Line ratings"
        role="group"
      >
        {lines.map((line) => (
          <Meter
            key={line.id}
            label={line.label}
            value={line.rating ?? 0}
            max={99}
            valueText={line.rating ?? "--"}
            ariaValueText={
              line.rating === null
                ? "No players yet"
                : `${line.rating}, ${line.filled} of ${line.slots} players`
            }
            tone="brand"
            size="sm"
          />
        ))}
      </div>
    </HudPanel>
  );
}
