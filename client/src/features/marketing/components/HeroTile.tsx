import { useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotionConfig, type Variants } from "motion/react";
import { PlayIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { StatReadout } from "@/components/ui/StatReadout";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../gsap";
import { HERO_FACTS, heroAction } from "../hub";
import { HERO_FAN } from "../showcase";
import HeroFan from "./HeroFan";
import PitchMarkings from "./PitchMarkings";

/** Cards turn over in this order (left, right, then the star), at these times in seconds. */
const FLIPS: [index: number, at: number][] = [
  [0, 1.05],
  [2, 1.25],
  [1, 1.55],
];

interface HeroTileProps {
  signedIn: boolean;
  /** Session still being restored: the key holds its space but stays hidden, so a signed-in
   * player never sees "Start drafting" flash first. */
  sessionPending: boolean;
  variants: Variants;
}

/**
 * The menu hub's feature tile: Draft, the main mode. Its intro (GSAP, ~2s, after the tile boots
 * in): the title slams in letter by letter from the left, a volt streak draws under the label,
 * the facts count up, three face-down cards deal up from the bottom edge and turn over (the 90+
 * star last, with a gold burst), then a light sweeps across the tile once. The key is pressable
 * from the start, so there is no Skip. Afterwards the fan floats while the tile is on screen.
 * Reduced motion: none of it, cards start face up.
 */
export default function HeroTile({ signedIn, sessionPending, variants }: HeroTileProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionConfig() ?? false;
  const [faceDown, setFaceDown] = useState(() => HERO_FAN.map(() => !reducedMotion));
  const action = heroAction(signedIn);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // Also covers the OS setting changing mid-intro: whatever is still face down turns over.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        setFaceDown(HERO_FAN.map(() => false));
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current!;
        const q = gsap.utils.selector(root);
        const reveal = (i: number) => setFaceDown((f) => f.map((v, j) => v && j !== i));

        // Letter slam. autoSplit re-splits once Barlow loads and keeps the tween's progress.
        SplitText.create(q("[data-hero-title]"), {
          type: "chars",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.chars, {
              xPercent: -70,
              skewX: -24,
              autoAlpha: 0,
              duration: 0.55,
              ease: "power4.out",
              stagger: 0.05,
              delay: 0.2,
            }),
        });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        gsap.set(q("[data-flip]"), { transformPerspective: 1200 });
        gsap.set(q("[data-hero-burst]"), { autoAlpha: 0, scale: 0.4 });
        tl.from(q("[data-hero-streak]"), { scaleX: 0, duration: 0.5, ease: "power2.out" }, 0.2)
          .from(q("[data-hero-fade]"), { autoAlpha: 0, y: 14, duration: 0.5, stagger: 0.08 }, 0.4)
          .from(
            q("[data-hero-count]"),
            {
              textContent: 0,
              snap: { textContent: 1 },
              duration: 0.8,
              ease: "power2.out",
              stagger: 0.08,
            },
            0.5,
          )
          .from(
            q("[data-hero-beam]"),
            { autoAlpha: 0, scaleY: 0, duration: 0.8, ease: "power2.out" },
            0.3,
          )
          .from(
            q("[data-deal]"),
            {
              y: 260,
              autoAlpha: 0,
              rotation: (i: number) => (1 - i) * 14,
              duration: 0.7,
              stagger: 0.09,
            },
            0.3,
          );

        for (const [i, at] of FLIPS) {
          const flip = q(`[data-flip="${i}"]`);
          tl.to(flip, { rotationY: 90, duration: 0.14, ease: "power2.in" }, at)
            .call(() => reveal(i), [], at + 0.14)
            .fromTo(
              flip,
              { rotationY: -90 },
              { rotationY: 0, duration: 0.24, ease: "power2.out" },
              at + 0.14,
            );
        }
        const starAt = FLIPS.at(-1)![1] + 0.14;
        tl.to(q("[data-hero-burst]"), { autoAlpha: 1, scale: 1.15, duration: 0.3 }, starAt)
          .to(
            q("[data-hero-burst]"),
            { autoAlpha: 0.6, scale: 1, duration: 0.7, ease: "power2.out" },
            starAt + 0.3,
          )
          .fromTo(
            q("[data-hero-sweep]"),
            { xPercent: -120, autoAlpha: 1 },
            { xPercent: 320, duration: 0.9, ease: "power2.inOut" },
            starAt + 0.15,
          )
          .set(q("[data-hero-sweep]"), { autoAlpha: 0 });

        // Idle float, only while the tile is on screen (DESIGN.md: pause off-screen effects).
        const float = gsap.to(q("[data-hero-float]"), {
          y: -8,
          duration: 2.8,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          paused: true,
        });
        const onScreen = ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (!self.isActive) float.pause();
            else if (tl.progress() === 1) float.play();
          },
        });
        tl.call(() => void (onScreen.isActive && float.play()));
      });
    },
    { scope: rootRef },
  );

  return (
    <motion.div ref={rootRef} variants={variants} data-tick className="flex">
      <HudPanel
        tone="volt"
        pad="none"
        feature
        aria-labelledby="hero-title"
        className="w-full overflow-hidden"
      >
        {/* Pitch markings and the one-off light sweep, clipped to the panel's cut. */}
        <span aria-hidden className="pointer-events-none absolute inset-px -z-[5] chamfer">
          <PitchMarkings className="absolute inset-x-0 bottom-0 h-[62%] w-full" />
          <span
            data-hero-sweep
            className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-linear-to-r from-transparent via-white/10 to-transparent opacity-0"
          />
        </span>

        <div className="grid items-center gap-2 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-4 lg:min-h-[30rem] lg:p-10">
          <div className="flex flex-col items-start">
            <p className="hud-label text-volt">Main mode</p>
            <span
              data-hero-streak
              aria-hidden
              className="mt-2 block h-0.5 w-16 origin-left bg-volt shadow-[0_0_10px_var(--volt)]"
            />
            <h2
              id="hero-title"
              data-hero-title
              className="mt-4 display-game text-menu text-fg [text-shadow:0_4px_24px_rgb(0_0_0/0.5)]"
            >
              Draft
            </h2>
            <p data-hero-fade className="mt-4 max-w-[30ch] text-body text-dim">
              Eleven packs, no rerolls. Pick a 90+ captain, keep one card per slot and chase 33
              chemistry.
            </p>
            <div data-hero-fade className={cn("mt-7", sessionPending && "invisible")}>
              <GameButton asChild size="lg">
                <Link to={action.to}>
                  <PlayIcon aria-hidden /> {action.label}
                </Link>
              </GameButton>
            </div>
            <div data-hero-fade className="mt-8 flex gap-7 sm:gap-9">
              {HERO_FACTS.map(({ label, value }) => (
                <StatReadout
                  key={label}
                  label={label}
                  size="sm"
                  value={<span data-hero-count>{value}</span>}
                />
              ))}
            </div>
          </div>

          <HeroFan
            faceDown={faceDown}
            className="mx-auto mt-6 w-full max-w-[20rem] drop-shadow-[0_0_28px_rgb(247_201_72/0.22)] sm:max-w-[24rem] md:mt-0 md:max-w-none"
          />
        </div>
      </HudPanel>
    </motion.div>
  );
}
