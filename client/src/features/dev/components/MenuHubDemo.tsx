import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { HammerIcon, LockIcon, PlayIcon, LayersIcon, UsersIcon } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel, type HudTone } from "@/components/ui/HudPanel";
import { duration, ease, stagger } from "@/lib/motion";
import { SAMPLE_PLAYERS } from "../samplePlayers";

/** Menu boot: tiles rise in one after another (signature motion v2). */
const list: Variants = { show: { transition: { staggerChildren: stagger.menu } } };
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

type TileProps = {
  title: string;
  copy: string;
  icon: ReactNode;
  tone: HudTone;
  locked?: boolean;
};

const Tile = ({ title, copy, icon, tone, locked }: TileProps) => (
  <motion.div variants={item}>
    <button
      type="button"
      disabled={locked}
      className="group/tile block w-full text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed"
    >
      <HudPanel
        tone={tone}
        pad="sm"
        className="transition-[translate,filter] duration-(--dur-fast) ease-swift group-hover/tile:not-group-disabled/tile:-translate-y-0.5 group-hover/tile:not-group-disabled/tile:drop-shadow-[0_0_14px_rgb(111_155_255/0.35)] motion-reduce:group-hover/tile:translate-y-0"
      >
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-control bg-sunken text-brand-bright shadow-[inset_0_0_0_1px_var(--hud-edge)] [&_svg]:size-5">
            {locked ? <LockIcon className="text-faint" /> : icon}
          </span>
          <span className="min-w-0">
            <span className="block display-game text-2xl leading-none text-fg">{title}</span>
            <span className="mt-1 block text-small text-dim">{copy}</span>
          </span>
        </div>
      </HudPanel>
    </button>
  </motion.div>
);

/**
 * Menu hub pattern (Home v2): one hero tile with the main action, a column of
 * secondary tiles. Demo only; the real one ships with the Home v2 item.
 */
const MenuHubDemo = () => (
  <motion.div
    className="grid gap-4 lg:grid-cols-[1.35fr_1fr]"
    variants={list}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.3 }}
  >
    <motion.div variants={item}>
      <HudPanel tone="volt" pad="lg" feature className="h-full overflow-hidden">
        {/* Faint pitch markings behind the fan: halfway line + centre circle. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-px -z-[5] bg-[radial-gradient(circle_at_78%_62%,transparent_0_86px,rgb(255_255_255/0.07)_87px_88px,transparent_89px),linear-gradient(90deg,transparent_calc(78%-0.5px),rgb(255_255_255/0.07)_calc(78%-0.5px)_calc(78%+0.5px),transparent_calc(78%+0.5px))] chamfer"
        />
        <div className="flex h-full flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xs">
            <p className="hud-label text-volt">Main mode</p>
            <h3 className="mt-3 display-game text-menu text-fg">Draft</h3>
            <p className="mt-3 text-small text-dim">
              Open a pack for every slot. Keep one, build the XI, chase 33 chemistry.
            </p>
            <GameButton className="mt-6" size="lg">
              <PlayIcon /> Play draft
            </GameButton>
          </div>
          <div
            className="relative mx-auto h-44 w-60 shrink-0 drop-shadow-[0_0_28px_rgb(247_201_72/0.35)] sm:mx-0 sm:h-64 sm:w-72"
            aria-hidden
          >
            {SAMPLE_PLAYERS.slice(2, 5).map((p, i) => (
              <div
                key={p.id}
                className="absolute bottom-0 left-1/2 w-24 origin-bottom sm:w-32"
                style={{
                  transform: `translateX(-50%) translateX(${(i - 1) * 64}%) translateY(${i === 1 ? -10 : 0}px) rotate(${(i - 1) * 10}deg)`,
                  zIndex: i === 1 ? 2 : 1,
                }}
              >
                <PlayerCard player={p} size="sm" ambient={false} />
              </div>
            ))}
          </div>
        </div>
      </HudPanel>
    </motion.div>
    <div className="grid gap-4">
      <Tile
        title="Free build"
        copy="Any player, any formation."
        icon={<HammerIcon />}
        tone="brand"
      />
      <Tile title="My squads" copy="Saved XIs and share links." icon={<LayersIcon />} tone="gold" />
      <Tile title="Community" copy="Coming soon." icon={<UsersIcon />} tone="none" locked />
    </div>
  </motion.div>
);

export default MenuHubDemo;
