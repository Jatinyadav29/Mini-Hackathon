import { motion, type Variants } from "motion/react";
import { useMySquads } from "@/features/squads/hooks/useMySquads";
import { duration, ease, stagger } from "@/lib/motion";
import type { User } from "@/types";
import { HUB_TILES, hubGreeting, squadsLine } from "../hub";
import HeroTile from "./HeroTile";
import HubTile from "./HubTile";

/** Menu boot (DESIGN.md signature motion): tiles rise 18px and fade in, one after another. */
const boot: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.menu } },
};
const tile: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

interface MenuHubProps {
  /** `null` when signed out. */
  user: User | null;
  sessionPending: boolean;
}

/**
 * The main menu (DESIGN.md → Menu hub): a header line, the Draft hero tile on the left and the
 * other modes as tiles on the right (stacked under it below `lg`). Fills the first screen on
 * desktop. My squads shows the player's squad count once it has loaded.
 */
export default function MenuHub({ user, sessionPending }: MenuHubProps) {
  const squads = useMySquads({ enabled: Boolean(user) });
  const squadCount = user && squads.isSuccess ? squads.data.length : undefined;

  return (
    <section
      aria-labelledby="menu-title"
      className="mx-auto flex max-w-page flex-col px-(--space-gutter) pt-8 pb-12 sm:pt-10 lg:min-h-[calc(100svh-3.5rem)] lg:justify-center lg:pb-16"
    >
      <header className={sessionPending ? "invisible" : undefined}>
        <p className="hud-label text-brand-bright">{hubGreeting(user?.name)}</p>
        <h1
          id="menu-title"
          className="mt-2 display-game text-5xl leading-[0.9] text-fg sm:text-6xl"
        >
          Main menu
        </h1>
      </header>

      <motion.div
        className="mt-6 grid gap-4 sm:mt-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-5"
        variants={boot}
        initial="hidden"
        animate="show"
      >
        <HeroTile signedIn={Boolean(user)} sessionPending={sessionPending} variants={tile} />
        <motion.ul
          aria-label="Other modes"
          variants={boot}
          className="grid gap-4 lg:grid-rows-5 lg:gap-4"
        >
          {HUB_TILES.map((t) => (
            <HubTile
              key={t.id}
              title={t.title}
              line={t.id === "squads" ? squadsLine(squadCount) : t.line}
              icon={t.icon}
              tone={t.tone}
              to={t.to}
              variants={tile}
            />
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
