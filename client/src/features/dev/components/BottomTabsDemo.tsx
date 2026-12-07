import { HomeIcon, HammerIcon, LayersIcon, PlayIcon } from "lucide-react";
import { RankBadge, type Rank } from "@/components/ui/RankBadge";
import { cn } from "@/lib/utils";

const SQUADS: { name: string; formation: string; ovr: number; rank: Rank }[] = [
  { name: "Night Owls XI", formation: "4-3-3 · Chem 31", ovr: 86, rank: "elite" },
  { name: "Budget Ballers", formation: "4-4-2 · Chem 27", ovr: 79, rank: "gold" },
];

const TABS = [
  { label: "Home", icon: HomeIcon },
  { label: "Build", icon: HammerIcon },
  { label: "Draft", icon: PlayIcon, primary: true },
  { label: "Squads", icon: LayersIcon },
] as const;

/**
 * Mobile bottom tab bar pattern (App shell v2): four tabs, the main mode
 * raised as a volt key in the middle, a lit rail over the active tab.
 * Demo only, drawn inside a phone-width frame; the real one is `components/layout/BottomTabs`.
 */
const BottomTabsDemo = () => (
  <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-sheet bg-bg ring-1 ring-line-strong">
    <div className="space-y-2.5 bg-floodlight bg-no-repeat p-4">
      <p className="hud-label text-dim">My squads</p>
      {SQUADS.map((sq) => (
        <div
          key={sq.name}
          className="flex items-center justify-between rounded-control bg-surface px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--hud-edge)]"
        >
          <span className="min-w-0">
            <span className="block truncate text-small font-semibold text-fg">{sq.name}</span>
            <span className="block text-caption text-dim">{sq.formation}</span>
          </span>
          <RankBadge rank={sq.rank} level={sq.ovr} size="sm" label={null} />
        </div>
      ))}
    </div>
    <nav
      aria-label="Demo tabs"
      className="grid grid-cols-4 border-t border-hud-edge bg-glass pb-2 backdrop-blur-md"
    >
      {TABS.map(({ label, icon: Icon, ...t }, i) => {
        const active = i === 0;
        const primary = "primary" in t;
        return (
          <a
            key={label}
            href="#layouts"
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex flex-col items-center gap-1 pt-2.5 outline-none focus-visible:text-fg",
              active ? "text-fg" : "text-dim",
            )}
          >
            {active && (
              <span
                aria-hidden
                className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-brand-bright shadow-[0_0_10px_var(--brand-bright)]"
              />
            )}
            {primary ? (
              // clip-path also clips shadows, so the 3D edge + glow live on a filter wrapper.
              <span className="-mt-7 drop-shadow-[0_4px_0_var(--volt-edge)]">
                <span className="grid size-12 place-items-center bg-volt text-volt-fg [--cut:8px] chamfer">
                  <Icon className="size-5" aria-hidden />
                </span>
              </span>
            ) : (
              <Icon className={cn("size-5", active && "text-brand-bright")} aria-hidden />
            )}
            <span className="hud-label text-[0.6875rem]">{label}</span>
          </a>
        );
      })}
    </nav>
  </div>
);

export default BottomTabsDemo;
