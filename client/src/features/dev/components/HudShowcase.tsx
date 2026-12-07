import { Link } from "react-router";
import { PlayIcon, ShuffleIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { Meter } from "@/components/ui/Meter";
import { RankBadge, type Rank } from "@/components/ui/RankBadge";
import { StatReadout } from "@/components/ui/StatReadout";

const RANKS: Rank[] = ["bronze", "silver", "gold", "elite", "legend"];

/** The v2 game primitives: GameButton, HudPanel, Meter, RankBadge, StatReadout. */
const HudShowcase = () => (
  <div className="grid gap-5 lg:grid-cols-2">
    <HudPanel title="GameButton" meta="One volt per screen" className="lg:col-span-2">
      <div className="flex flex-wrap items-end gap-4">
        <GameButton size="xl">
          <PlayIcon /> Play draft
        </GameButton>
        <GameButton variant="brand">Free build</GameButton>
        <GameButton variant="secondary">
          <ShuffleIcon /> Shuffle
        </GameButton>
        <GameButton variant="danger" size="md">
          <Trash2Icon /> Abandon
        </GameButton>
        <GameButton size="md" disabled>
          Locked
        </GameButton>
        <GameButton variant="secondary" size="md" asChild>
          <Link to="/dev/cards">Card lab</Link>
        </GameButton>
      </div>
      <p className="mt-4 text-small text-dim">
        Hover lifts the face and sweeps a shine; press pushes it onto the 4px underside. Sizes md 44
        · lg 56 · xl 64. Reduced motion: no lift, no shine.
      </p>
    </HudPanel>

    <HudPanel title="Meter" meta="Spring fill, transform only">
      <div className="space-y-5">
        <Meter label="Chemistry" value={31} max={33} tone="chem" segments={11} />
        <Meter label="Squad complete" value={9} max={11} tone="volt" segments={11} />
        <Meter label="Squad OVR" value={86} max={99} valueText="86" tone="brand" />
        <Meter
          label="Season XP"
          value={7400}
          max={10000}
          valueText="7,400"
          ariaValueText="7,400 of 10,000 XP"
          tone="elite"
          size="sm"
        />
      </div>
    </HudPanel>

    <HudPanel title="RankBadge" meta="Rarity scale" tone="gold">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          {RANKS.map((r, i) => (
            <RankBadge key={r} rank={r} level={i + 1} />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <RankBadge rank="legend" level={1} size="lg" glow label="Legend I" />
          <RankBadge rank="elite" size="sm" label={null} />
          <RankBadge rank="gold" level={3} size="sm" />
        </div>
        <div className="flex flex-wrap gap-2">
          {RANKS.map((r) => (
            <Badge key={r} variant={r}>
              {r}
            </Badge>
          ))}
        </div>
      </div>
    </HudPanel>

    <HudPanel title="StatReadout" meta="Label over number" tone="volt">
      <div className="grid grid-cols-3 gap-4">
        <StatReadout label="Squad OVR" value="86" delta={2} />
        <StatReadout label="Chemistry" value="31" unit="/ 33" tone="volt" />
        <StatReadout label="Coins" value="12,450" size="sm" tone="gold" />
      </div>
    </HudPanel>

    <div className="grid gap-4 sm:grid-cols-2">
      <HudPanel title="Default" tone="brand" pad="sm">
        <p className="text-small text-dim">Chamfered, lit rim, tone rail.</p>
      </HudPanel>
      <HudPanel title="Rounded" tone="legend" chamfer={false} pad="sm">
        <p className="text-small text-dim">chamfer=false, for dense lists.</p>
      </HudPanel>
      <div className="relative overflow-hidden rounded-panel bg-pitch p-3 sm:col-span-2">
        <div
          aria-hidden
          className="absolute inset-0 bg-[repeating-linear-gradient(90deg,var(--pitch)_0_40px,var(--pitch-stripe)_40px_80px)]"
        />
        <HudPanel title="Glass" meta="Over the pitch" glass tone="elite" pad="sm">
          <p className="text-small text-fg">Translucent fill + blur, for HUD over art.</p>
        </HudPanel>
      </div>
    </div>
  </div>
);

export default HudShowcase;
