import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { ArrowLeftIcon, ArrowUpRightIcon, PackageOpenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { StatReadout } from "@/components/ui/StatReadout";
import { useSession } from "@/features/auth/hooks/useSession";
import { duration, ease, stagger } from "@/lib/motion";
import { ABOUT_STATS, DATA_CREDITS, REPO_URL } from "../about";
import { heroAction } from "../hub";
import MakerPanel from "../components/MakerPanel";
import RoadmapPanel from "../components/RoadmapPanel";
import StackPanel from "../components/StackPanel";

/** Menu boot (DESIGN.md): panels rise 18px and fade in, one after another. */
const boot: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.menu } },
};
const panel: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

const outLink =
  "inline-flex items-center gap-1 rounded-chip text-small text-dim transition-colors duration-(--dur-fast) outline-none hover:text-fg focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-ring/60";

/**
 * `/about` (linked from the footer only): what the app is, who made it, the stack and the
 * roadmap, as HUD panels on the stage. Public; the volt key starts a draft, or sign-up when
 * signed out.
 */
export default function About() {
  const { user } = useSession();
  const play = heroAction(Boolean(user));

  return (
    <div className="bg-stage font-ui text-fg">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="hud-label text-brand-bright">About</p>
            <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
              The project
            </h1>
          </div>
          <Button variant="secondary" asChild className="self-start sm:self-auto">
            <Link to="/">
              <ArrowLeftIcon data-icon="inline-start" aria-hidden />
              Main menu
            </Link>
          </Button>
        </header>

        <motion.div
          className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]"
          variants={boot}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={panel}>
            <HudPanel feature tone="volt" pad="lg" className="h-full" aria-labelledby="about-title">
              <p className="hud-label text-brand-bright">Squad Draft Studio</p>
              <h2
                id="about-title"
                className="mt-2 display-game text-[2.5rem] leading-[0.9] text-fg sm:text-6xl"
              >
                Draft. Build. Share.
              </h2>
              <p className="mt-4 max-w-prose text-body text-dim">
                A football squad builder in the spirit of the game menus you know. Open packs, draft
                a starting XI around your captain, chase rating and chemistry, then save the squad
                and share the link.
              </p>
              <p className="mt-3 max-w-prose text-small text-dim">
                It started as a client-only entry for the Sheryians Coding School mini-hackathon and
                is being rebuilt as a full-stack app: a typed API, real accounts, a player database
                and original card designs.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-5 sm:grid-cols-4">
                {ABOUT_STATS.map((stat) => (
                  <div key={stat.label}>
                    <dt className="sr-only">{stat.label}</dt>
                    <dd>
                      <StatReadout label={stat.label} value={stat.value} size="sm" />
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <GameButton size="md" asChild>
                  <Link to={play.to}>
                    <PackageOpenIcon aria-hidden />
                    {play.label}
                  </Link>
                </GameButton>
                <Button variant="secondary" asChild>
                  <a href={REPO_URL} target="_blank" rel="noreferrer">
                    Source on GitHub
                    <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </Button>
              </div>
            </HudPanel>
          </motion.div>

          <div className="grid gap-5">
            <motion.div variants={panel}>
              <MakerPanel />
            </motion.div>
            <motion.div variants={panel}>
              <HudPanel title="Credits" titleAs="h2" tone="none" className="h-full">
                <ul className="space-y-2">
                  {DATA_CREDITS.map((credit) => (
                    <li key={credit.href}>
                      <a href={credit.href} target="_blank" rel="noreferrer" className={outLink}>
                        {credit.label}
                        <ArrowUpRightIcon className="size-3.5 text-faint" aria-hidden />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-line pt-4 text-caption text-dim">
                  A fan project inspired by EA Sports FC, not affiliated with or endorsed by EA.
                  Card designs are original.
                </p>
              </HudPanel>
            </motion.div>
          </div>

          <motion.div variants={panel}>
            <StackPanel />
          </motion.div>
          <motion.div variants={panel}>
            <RoadmapPanel />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
