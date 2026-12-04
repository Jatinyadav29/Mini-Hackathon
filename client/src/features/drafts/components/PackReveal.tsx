import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotionConfig } from "motion/react";
import { FastForward } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import { revealKind, revealOrder } from "../draftPlay";
import Walkout from "./Walkout";

gsap.registerPlugin(useGSAP);

interface PackRevealProps {
  title: string;
  subtitle?: string;
  players: Player[];
  /** Play the deal + flips. Off for a pack already seen (re-shown after "Back to pitch"). */
  animate: boolean;
  confirmLabel: string;
  pending?: boolean;
  error?: string | null;
  /** Shown under each card once the pack is revealed (e.g. chemistry gain). */
  renderMeta?: (player: Player) => ReactNode;
  onRevealed?: () => void;
  onConfirm: (player: Player) => void;
  /** Close without picking (the pack stays open on the server). Escape does the same. */
  onHide?: () => void;
  /** Motion `layoutId` prefix, so the picked card flies to its slot. */
  layoutPrefix?: string;
}

/**
 * A 5-card pack (CARD_DESIGNS.md, "Draft reveal"): face-down cards deal in, then flip one at a
 * time, lowest rated first; 86+ get a light burst, 90+ a walkout first. GSAP timeline, ~3s,
 * skippable. Reduced motion: no sequence, cards are face up at once (DESIGN.md).
 */
export default function PackReveal({
  title,
  subtitle,
  players,
  animate,
  confirmLabel,
  pending = false,
  error,
  renderMeta,
  onRevealed,
  onConfirm,
  onHide,
  layoutPrefix,
}: PackRevealProps) {
  const reducedMotion = useReducedMotionConfig() ?? false;
  const play = animate && !reducedMotion;
  const rootRef = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const [revealed, setRevealed] = useState(() => players.map(() => !play));
  const [done, setDone] = useState(!play);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = players.find((p) => p.id === selectedId);

  const reveal = (i: number) => setRevealed((r) => r.map((v, j) => v || j === i));
  const finish = () => {
    setRevealed(players.map(() => true));
    setDone(true);
  };

  useGSAP(
    () => {
      if (!play) return;
      const q = gsap.utils.selector(rootRef);
      const tl = gsap.timeline();
      timeline.current = tl;
      gsap.set(q("[data-flip]"), { transformPerspective: 900 });

      // Every step is placed at an explicit time `t`, so a burst fading out never delays the
      // next flip. ~2.7s for a plain pack, +0.85s per walkout.
      tl.from(q("[data-deal]"), {
        y: 90,
        opacity: 0,
        scale: 0.85,
        rotation: (i: number) => (i - 2) * 5,
        duration: 0.4,
        ease: "power3.out",
        stagger: 0.07,
      });
      let t = tl.duration() + 0.1;

      for (const i of revealOrder(players)) {
        const kind = revealKind(players[i]!.rating);
        if (kind === "walkout") {
          const w = `[data-walkout="${i}"]`;
          tl.to(q(w), { autoAlpha: 1, duration: 0.2 }, t)
            .fromTo(
              q(`${w} [data-beam]`),
              { scaleY: 0 },
              { scaleY: 1, duration: 0.4, ease: "power2.out" },
              t,
            )
            .fromTo(
              q(`${w} [data-flag]`),
              { scale: 0.5, autoAlpha: 0 },
              { scale: 1, autoAlpha: 1, duration: 0.3, ease: "back.out(2)" },
              t + 0.2,
            )
            .fromTo(
              q(`${w} [data-walkout-info]`),
              { y: 14, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.25 },
              t + 0.35,
            )
            .to(q(w), { autoAlpha: 0, duration: 0.2 }, t + 0.85);
          t += 0.85;
        }
        const flip = q(`[data-flip="${i}"]`);
        tl.to(flip, { rotationY: 90, duration: 0.12, ease: "power2.in" }, t)
          .call(() => reveal(i), [], t + 0.12)
          .fromTo(
            flip,
            { rotationY: -90 },
            { rotationY: 0, duration: 0.2, ease: "power2.out" },
            t + 0.12,
          );
        if (kind !== "plain") {
          const burst = q(`[data-burst="${i}"]`);
          tl.fromTo(
            burst,
            { scale: 0.4, autoAlpha: 0 },
            { scale: 1.3, autoAlpha: 1, duration: 0.3, ease: "power2.out" },
            t + 0.12,
          ).to(
            burst,
            { autoAlpha: kind === "walkout" ? 0.55 : 0.3, scale: 1.1, duration: 0.5 },
            t + 0.42,
          );
        }
        t += 0.38;
      }
      // Done when the last card lands; its burst may still be settling.
      tl.call(finish, [], t);
    },
    { scope: rootRef },
  );

  const skip = () => {
    timeline.current?.progress(1);
    finish();
  };

  useEffect(() => {
    if (done) onRevealed?.();
    // onRevealed is informational; only the transition to done matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  useEffect(() => {
    if (!onHide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && done && !pending) onHide();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onHide, done, pending]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pack-title"
      data-testid="pack-reveal"
      data-done={done || undefined}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg/95 px-3 py-6 backdrop-blur-md sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6">
        <header className="space-y-1 text-center">
          <h2
            id="pack-title"
            className="font-num text-2xl font-bold tracking-wide text-fg uppercase sm:text-3xl"
          >
            {title}
          </h2>
          {subtitle && <p className="text-sm text-dim">{subtitle}</p>}
        </header>

        <ul className="flex flex-wrap justify-center gap-3 sm:gap-4" aria-live="polite">
          {players.map((player, i) => {
            const isSelected = player.id === selectedId;
            return (
              <li key={player.id} data-deal className="relative flex flex-col items-center gap-2">
                <span
                  data-burst={i}
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute inset-[-12%] rounded-full opacity-0 blur-2xl",
                    revealKind(player.rating) === "walkout" ? "bg-volt/50" : "bg-brand-bright/45",
                  )}
                />
                <button
                  type="button"
                  disabled={!done || pending}
                  aria-pressed={done ? isSelected : undefined}
                  onClick={() => setSelectedId(player.id)}
                  className="@container relative block w-[min(28vw,10rem)] cursor-pointer rounded-[1rem] focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none disabled:cursor-default sm:w-[min(17vw,11rem)]"
                >
                  <div data-flip={i}>
                    <PlayerCard
                      player={player}
                      size="md"
                      fluid
                      faceDown={!revealed[i]}
                      selected={isSelected}
                      interactive={done}
                      layoutId={
                        isSelected && layoutPrefix ? `${layoutPrefix}${player.id}` : undefined
                      }
                    />
                  </div>
                </button>
                <div className={cn("min-h-5 text-xs font-semibold", !done && "invisible")}>
                  {done && renderMeta?.(player)}
                </div>
              </li>
            );
          })}
        </ul>

        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {done ? (
            <>
              {onHide && (
                <Button variant="ghost" onClick={onHide} disabled={pending}>
                  Back to pitch
                </Button>
              )}
              <Button
                variant="volt"
                size="lg"
                disabled={!selected || pending}
                onClick={() => selected && onConfirm(selected)}
              >
                {pending ? "Saving…" : confirmLabel}
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={skip} autoFocus>
              <FastForward aria-hidden />
              Skip
            </Button>
          )}
        </div>
      </div>

      {play &&
        players.map(
          (p, i) =>
            revealKind(p.rating) === "walkout" && <Walkout key={p.id} player={p} index={i} />,
        )}
    </div>
  );
}
