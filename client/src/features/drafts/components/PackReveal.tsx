import { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotionConfig } from "motion/react";
import { ArrowLeftIcon, CheckIcon, FastForward } from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import FormAlert from "@/components/feedback/FormAlert";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { revealCue } from "@/features/sound/cues";
import { playCue } from "@/features/sound/engine";
import { cn } from "@/lib/utils";
import type { Player } from "@/types";
import { revealKind, revealOrder } from "../draftPlay";
import Walkout from "./Walkout";

gsap.registerPlugin(useGSAP);

interface PackRevealProps {
  /** Small HUD label over the title ("ST pack", "Captain pack"). */
  kicker: string;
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

/** Burst colour by rarity: gold for 86+, elite for 90+ (the rank scale marks rarity). */
const BURST = { burst: "bg-rank-gold/45", walkout: "bg-rank-elite/50", plain: "" } as const;

/**
 * A 5-card pack (CARD_DESIGNS.md, "Draft reveal") as its own screen: a lit stage with a HUD
 * title, the cards standing on a floor light, and an action bar along the bottom. Face-down
 * cards deal in, then flip one at a time, lowest rated first; 86+ get a gold burst, 90+ walk
 * out first (elite). GSAP timeline, ~3s, skippable. Reduced motion: no sequence, cards are face
 * up at once (DESIGN.md).
 */
export default function PackReveal({
  kicker,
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
  /** Set while Skip jumps the timeline to its end, so the flips it fires stay silent. */
  const skipping = useRef(false);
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
      // next flip. ~2.9s for a plain pack, +0.85s per walkout.
      tl.from(q("[data-floor]"), {
        scaleX: 0,
        autoAlpha: 0,
        duration: 0.35,
        ease: "power2.out",
      }).from(
        q("[data-deal]"),
        {
          y: 90,
          opacity: 0,
          scale: 0.85,
          rotation: (i: number) => (i - 2) * 5,
          duration: 0.4,
          ease: "power3.out",
          stagger: 0.07,
        },
        0.1,
      );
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
              q(`${w} [data-streak]`),
              { scaleX: 0 },
              { scaleX: 1, duration: 0.35, ease: "power3.out", stagger: 0.06 },
              t + 0.15,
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
        // immediateRender off: a fromTo applies its start values when it's built, which would
        // turn every face-down card edge-on (invisible) until its own flip.
        tl.to(flip, { rotationY: 90, duration: 0.12, ease: "power2.in" }, t)
          .call(
            () => {
              reveal(i);
              if (!skipping.current) playCue(revealCue(kind));
            },
            [],
            t + 0.12,
          )
          .fromTo(
            flip,
            { rotationY: -90 },
            { rotationY: 0, duration: 0.2, ease: "power2.out", immediateRender: false },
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
    skipping.current = true;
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
      className="fixed inset-0 z-(--z-modal) flex flex-col overflow-y-auto bg-stage font-ui text-fg"
    >
      {/* Key light from above, centred on the cards. */}
      <span
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(60%_55%_at_50%_0%,rgb(42_99_246/0.28),transparent_70%)]"
      />

      <div className="relative mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-(--space-gutter) py-8">
        <header className="text-center">
          <p className="hud-label text-brand-bright">{kicker}</p>
          <h2 id="pack-title" className="mt-2 display-game text-4xl leading-none sm:text-5xl">
            {title}
          </h2>
          {subtitle && <p className="mt-3 text-sm text-dim">{subtitle}</p>}
        </header>

        <div className="relative w-full">
          <ul className="relative flex flex-wrap justify-center gap-3 sm:gap-4" aria-live="polite">
            {players.map((player, i) => {
              const isSelected = player.id === selectedId;
              const kind = revealKind(player.rating);
              return (
                <li key={player.id} data-deal className="relative flex flex-col items-center gap-2">
                  {kind !== "plain" && (
                    <span
                      data-burst={i}
                      aria-hidden
                      className={cn(
                        "pointer-events-none absolute inset-[-12%] rounded-full blur-2xl",
                        play ? "opacity-0" : "opacity-30",
                        BURST[kind],
                      )}
                    />
                  )}
                  <button
                    type="button"
                    disabled={!done || pending}
                    aria-pressed={done ? isSelected : undefined}
                    data-tick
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
          {/* Floor light the cards stand on. */}
          <span
            data-floor
            aria-hidden
            className="pointer-events-none mx-auto mt-1 block h-px w-full max-w-3xl bg-linear-to-r from-transparent via-brand-bright/70 to-transparent shadow-[0_0_18px_rgb(107_151_255/0.6)]"
          />
        </div>

        {error && (
          <div className="w-full max-w-md">
            <FormAlert message={error} />
          </div>
        )}
      </div>

      {/* Action bar: the selection on the left, the keys on the right. */}
      <div className="sticky bottom-0 border-t border-line bg-glass backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-(--space-gutter) py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {done ? (
            <>
              <p className="min-w-0 text-sm text-dim" aria-live="polite">
                {selected ? (
                  <span className="flex items-center gap-2">
                    <CheckIcon className="size-4 shrink-0 text-volt" aria-hidden />
                    <span className="truncate display-game text-lg text-fg">{selected.name}</span>
                    <span className="hud-label">
                      {selected.positions[0]} · {selected.rating}
                    </span>
                  </span>
                ) : (
                  "Tap a card to select it."
                )}
              </p>
              <div className="flex flex-1 items-center justify-end gap-3 sm:flex-none">
                {onHide && (
                  <Button variant="secondary" onClick={onHide} disabled={pending}>
                    <ArrowLeftIcon data-icon="inline-start" aria-hidden />
                    Back to pitch
                  </Button>
                )}
                <GameButton
                  size="md"
                  disabled={!selected || pending}
                  onClick={() => selected && onConfirm(selected)}
                  className="flex-1 sm:flex-none"
                >
                  {pending ? "Saving…" : confirmLabel}
                </GameButton>
              </div>
            </>
          ) : (
            <>
              <p className="hud-label text-dim" role="status">
                Opening pack…
              </p>
              <Button variant="secondary" onClick={skip} autoFocus>
                <FastForward data-icon="inline-start" aria-hidden />
                Skip
              </Button>
            </>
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
