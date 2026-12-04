import { motion } from "motion/react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts";
import { cardStats } from "@/lib/player";
import { duration, ease } from "@/lib/motion";
import type { Player } from "@/types";
import { statBand, statSummary } from "../playerDetail";

const SIZE = 280;
const RADIUS = 92;

const BAND_FILL = ["fill-chem-0", "fill-chem-1", "fill-chem-2", "fill-chem-3"] as const;

interface TickProps {
  x?: number | string;
  y?: number | string;
  textAnchor?: string;
  index?: number;
}

/**
 * The six face stats as a hexagon, 0–99 on every axis. Recharts draws it with its own
 * animation off: the chart grows in as one piece (transform + opacity only, DESIGN.md).
 * Colours are set from CSS (SVG attributes can't read our custom properties).
 */
export default function StatRadar({ player }: { player: Pick<Player, "stats" | "positions"> }) {
  const data = cardStats(player);

  const tick = ({ x = 0, y = 0, textAnchor = "middle", index = 0 }: TickProps) => {
    const stat = data[index];
    // Push labels away from the hexagon's top and bottom points so they don't sit on the line.
    const dy = index === 0 ? -10 : index === 3 ? 12 : 0;
    return (
      <text
        x={Number(x)}
        y={Number(y) + dy}
        textAnchor={textAnchor as "start" | "middle" | "end"}
        dominantBaseline="central"
      >
        <tspan className="fill-dim text-micro uppercase">{stat.label} </tspan>
        <tspan className={`font-num text-stat nums-tabular ${BAND_FILL[statBand(stat.value)]}`}>
          {stat.value}
        </tspan>
      </text>
    );
  };

  return (
    <motion.div
      role="img"
      aria-label={`Attributes: ${statSummary(player)}`}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: duration.slower, ease: ease.glide }}
      className="mx-auto w-fit [&_.recharts-polar-grid_line]:stroke-line-strong [&_.recharts-polar-grid_path]:fill-none [&_.recharts-polar-grid_path]:stroke-line-strong [&_.recharts-radar-polygon_path]:fill-brand/30 [&_.recharts-radar-polygon_path]:stroke-brand-bright [&_.recharts-radar-polygon_path]:stroke-2"
    >
      <div aria-hidden>
        <RadarChart
          width={SIZE}
          height={SIZE - 24}
          data={data}
          outerRadius={RADIUS}
          accessibilityLayer={false}
          margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        >
          <PolarGrid gridType="polygon" />
          <PolarRadiusAxis domain={[0, 99]} tick={false} axisLine={false} tickCount={4} />
          <PolarAngleAxis dataKey="label" tick={tick} />
          <Radar dataKey="value" isAnimationActive={false} dot={false} />
        </RadarChart>
      </div>
    </motion.div>
  );
}
