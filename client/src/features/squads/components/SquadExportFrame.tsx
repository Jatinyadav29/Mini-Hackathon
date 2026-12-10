import { useMemo, type Ref } from "react";
import { MotionConfig } from "motion/react";
import { resolveVariant } from "@/components/cards/cardVariants";
import PlayerCard from "@/components/cards/PlayerCard";
import CaptainChip from "@/components/pitch/CaptainChip";
import EmptySlot from "@/components/pitch/EmptySlot";
import Pitch from "@/components/pitch/Pitch";
import { RankBadge } from "@/components/ui/RankBadge";
import { StatReadout } from "@/components/ui/StatReadout";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { squadChemistry, squadPlayers } from "@/lib/squad";
import type { Squad } from "@/types";
import { squadRank } from "../collection";
import { EXPORT_WIDTH } from "../exportImage";

interface SquadExportFrameProps {
  squad: Squad;
  ref?: Ref<HTMLDivElement>;
}

/**
 * What "Save image" captures: a fixed-width poster of the squad (name, maker, readouts, the
 * pitch with its real cards), the same at every screen size. It renders without motion, so
 * nothing is caught mid-entrance.
 */
export default function SquadExportFrame({ squad, ref }: SquadExportFrameProps) {
  const players = useMemo(() => squadPlayers(squad), [squad]);
  const chemistry = useMemo(
    () => squadChemistry(squad.formation, players),
    [squad.formation, players],
  );
  const theme = squad.cardTheme ?? "auto";
  const rank = squadRank(squad.ovr);

  return (
    <MotionConfig reducedMotion="always">
      <div ref={ref} style={{ width: EXPORT_WIDTH }} className="bg-stage p-12 font-ui text-fg">
        <div className="flex items-start justify-between gap-8">
          <div className="min-w-0">
            <p className="hud-label text-volt">Squad Draft Studio</p>
            <p className="mt-3 display-game text-6xl leading-none break-words">{squad.name}</p>
            <p className="mt-3 hud-label text-dim">
              {squad.formation} · by {squad.owner.name}
            </p>
          </div>
          <RankBadge rank={rank} size="lg" glow />
        </div>

        <div className="mt-8 flex gap-12">
          <StatReadout label="Squad OVR" value={squad.ovr} tone="gold" />
          <StatReadout
            label="Chemistry"
            value={chemistry.total}
            unit={`/ ${MAX_SQUAD_CHEMISTRY}`}
          />
          {squad.mode === "budget" && squad.budget !== undefined && (
            <StatReadout
              label="Cost"
              value={(squad.cost ?? 0).toLocaleString()}
              unit={`/ ${squad.budget.toLocaleString()}`}
            />
          )}
        </div>

        <Pitch
          formation={squad.formation}
          chemistry={chemistry}
          className="mt-10 h-[68rem] sm:h-[68rem] md:h-[68rem]"
          renderSlot={(slot) => {
            const player = players[slot.id];
            if (!player) return <EmptySlot slot={slot} />;
            const captain = slot.id === squad.captainSlot;
            return (
              <div className="relative">
                <PlayerCard
                  player={player}
                  variant={resolveVariant(player, { theme, captain })}
                  size="mini"
                  fluid
                  ambient={false}
                />
                {captain && <CaptainChip />}
              </div>
            );
          }}
        />
      </div>
    </MotionConfig>
  );
}
