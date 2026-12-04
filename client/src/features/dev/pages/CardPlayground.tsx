import { useCallback } from "react";
import { Link } from "react-router";
import { MotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import CardMatrix from "../components/CardMatrix";
import NationRow from "../components/NationRow";
import PlaygroundControls from "../components/PlaygroundControls";
import { usePlaygroundState } from "../hooks/usePlaygroundState";
import { ALL_SIZES, ALL_VARIANTS, toggleIn, type PlaygroundState } from "../playgroundParams";
import { SAMPLE_PLAYERS, SAMPLE_WITH_ART } from "../samplePlayers";

const PLAYERS = [SAMPLE_WITH_ART, ...SAMPLE_PLAYERS];
const MOTION_CONFIG = { system: "user", on: "always", off: "never" } as const;
const STAGE_CLASS: Record<PlaygroundState["stage"], string> = {
  bg: "bg-bg",
  surface: "bg-surface-2",
  pitch: "bg-pitch",
};

/**
 * /dev/cards: every card variant × size with shared toggles (tilt, reduced
 * motion, face down, selected, background), for visual QA and contrast checks.
 * State lives in the URL. Dev only, like /dev/design.
 */
const CardPlayground = () => {
  const [state, update] = usePlaygroundState();
  const player = PLAYERS.find((p) => p.id === state.player) ?? SAMPLE_WITH_ART;
  const toggleVariant = useCallback(
    (v: PlaygroundState["variants"][number]) =>
      update({ variants: toggleIn(state.variants, v, ALL_VARIANTS) }),
    [state.variants, update],
  );
  const toggleSize = useCallback(
    (s: PlaygroundState["sizes"][number]) => update({ sizes: toggleIn(state.sizes, s, ALL_SIZES) }),
    [state.sizes, update],
  );

  return (
    <MotionConfig reducedMotion={MOTION_CONFIG[state.reducedMotion]}>
      <div
        className={cn(
          "min-h-svh font-ui text-body text-fg [color-scheme:dark]",
          STAGE_CLASS[state.stage],
        )}
      >
        <div className="mx-auto max-w-page px-(--space-gutter) pt-14 pb-24">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-h1 text-fg">Card playground</h1>
              <p className="mt-3 max-w-xl text-dim">
                Every variant and size. Hover with a mouse to tilt. Turn “Face down” off to play
                each variant’s reveal. Spec: <code>docs/CARD_DESIGNS.md</code>.
              </p>
            </div>
            <Link
              to="/dev/design"
              className="rounded-control bg-surface px-3 py-1.5 text-small text-dim ring-1 ring-line hover:bg-surface-2 hover:text-fg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Design tokens →
            </Link>
          </header>

          <div className="sticky top-0 z-(--z-sticky) -mx-2 mb-10 px-2 py-2 backdrop-blur-sm">
            <PlaygroundControls
              state={state}
              update={update}
              toggleVariant={toggleVariant}
              toggleSize={toggleSize}
            />
          </div>

          <div className="space-y-14">
            <CardMatrix player={player} state={state} />
            {state.variants.includes("nation") && <NationRow state={state} />}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};

export default CardPlayground;
