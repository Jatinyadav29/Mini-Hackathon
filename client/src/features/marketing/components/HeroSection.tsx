import { useRef, useState } from "react";
import { Link } from "react-router";
import { useReducedMotionConfig } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../gsap";
import { HERO_FAN, landingCtas } from "../showcase";
import HeroFan from "./HeroFan";
import PitchMarkings from "./PitchMarkings";

const STATS = [
  { value: "1,000+", label: "Players" },
  { value: "5", label: "Formations" },
  { value: "10", label: "Card designs" },
];

/** Cards turn over in this order (left, right, then the star), at these times in seconds. */
const FLIPS: [index: number, at: number][] = [
  [0, 1.2],
  [2, 1.42],
  [1, 1.75],
];

interface HeroSectionProps {
  signedIn: boolean;
  /** Session still being restored: the actions hold their space but stay hidden, so a signed-in
   * player never sees "Sign in" flash first. */
  sessionPending: boolean;
}

/**
 * The landing hero. One GSAP intro (~2.2s, DESIGN.md "hero intro"): the headline rises word by
 * word out of line masks (SplitText), copy and actions fade up, then three face-down cards deal
 * into a fan and turn over, the 90+ star last with a gold burst. The page is usable throughout
 * (the actions are in by ~1s), so there's no Skip. Afterwards the fan floats while the hero is
 * on screen and drifts up as it scrolls away. Reduced motion: none of it, cards start face up.
 */
export default function HeroSection({ signedIn, sessionPending }: HeroSectionProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionConfig() ?? false;
  const [faceDown, setFaceDown] = useState(() => HERO_FAN.map(() => !reducedMotion));
  const { primary, secondary } = landingCtas(signedIn);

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

        // autoSplit re-splits when the webfont lands or the width changes, and keeps the
        // returned tween's progress, so the masks always match the real lines.
        SplitText.create(q("[data-hero-title]"), {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.words, {
              yPercent: 120,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.06,
              delay: 0.1,
            }),
        });

        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        gsap.set(q("[data-flip]"), { transformPerspective: 1200 });
        gsap.set(q("[data-hero-burst]"), { autoAlpha: 0, scale: 0.4 });
        tl.from(q("[data-hero-eyebrow]"), { autoAlpha: 0, y: 12, duration: 0.5 }, 0)
          .from(q("[data-hero-fade]"), { autoAlpha: 0, y: 18, duration: 0.6, stagger: 0.1 }, 0.5)
          .from(
            q("[data-hero-beam]"),
            { autoAlpha: 0, scaleY: 0, duration: 0.8, ease: "power2.out" },
            0.3,
          )
          .from(
            q("[data-deal]"),
            {
              y: 180,
              autoAlpha: 0,
              rotation: (i: number) => (1 - i) * 12,
              duration: 0.75,
              stagger: 0.09,
            },
            0.35,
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
        tl.to(q("[data-hero-burst]"), { autoAlpha: 1, scale: 1.15, duration: 0.3 }, starAt).to(
          q("[data-hero-burst]"),
          { autoAlpha: 0.6, scale: 1, duration: 0.7, ease: "power2.out" },
          starAt + 0.3,
        );

        // Idle float, only while the hero is on screen (DESIGN.md: pause off-screen effects).
        const float = gsap.to(q("[data-hero-float]"), {
          y: -10,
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

        gsap.to(q("[data-hero-parallax]"), {
          yPercent: -10,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative isolate overflow-hidden"
      aria-labelledby="hero-title"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-floodlight" />
      <PitchMarkings className="absolute inset-x-0 bottom-0 -z-10 mx-auto h-[70%] w-full max-w-[90rem]" />

      <div className="mx-auto grid max-w-page items-center gap-12 px-(--space-gutter) pt-12 pb-16 sm:pt-16 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8 lg:py-20">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <p
            data-hero-eyebrow
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-micro text-dim uppercase"
          >
            <span className="size-1.5 rounded-full bg-volt" aria-hidden />
            Squad Draft Studio
          </p>

          <h1
            id="hero-title"
            data-hero-title
            className="mt-6 max-w-[13ch] text-display display-sport text-fg"
          >
            Draft the XI <span className="text-brand-bright">nobody else</span> can.
          </h1>

          <p data-hero-fade className="mt-6 max-w-[34rem] text-body text-dim">
            Open packs drawn on the server, build around a 90+ captain and chase perfect chemistry
            across five formations. Then share the squad with one link.
          </p>

          <div
            data-hero-fade
            className={cn(
              "mt-8 flex w-full flex-col gap-3 xs:w-auto xs:flex-row",
              sessionPending && "invisible",
            )}
          >
            <Button asChild variant="volt" size="lg">
              <Link to={primary.to}>
                {primary.label} <ArrowRight data-icon="inline-end" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to={secondary.to}>{secondary.label}</Link>
            </Button>
          </div>

          <dl data-hero-fade className="mt-10 flex gap-8 sm:gap-10">
            {STATS.map(({ value, label }) => (
              <div key={label} className="flex flex-col gap-1.5">
                <dt className="text-micro text-dim uppercase">{label}</dt>
                <dd className="font-num text-[1.75rem] leading-none font-bold text-fg nums-tabular">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroFan faceDown={faceDown} />
      </div>
    </section>
  );
}
