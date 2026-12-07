import type { ComponentProps, CSSProperties, ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type HudTone = "brand" | "volt" | "gold" | "elite" | "legend" | "danger" | "none";

const TONE_VAR: Record<Exclude<HudTone, "none">, string> = {
  brand: "var(--brand-bright)",
  volt: "var(--volt)",
  gold: "var(--rank-gold)",
  elite: "var(--rank-elite)",
  legend: "var(--rank-legend)",
  danger: "var(--danger)",
};

type HudPanelProps = Omit<ComponentProps<"section">, "title"> & {
  /** Short heading, set as a HUD label (condensed caps). */
  title?: ReactNode;
  /** Heading element for `title`. Default h3. */
  titleAs?: ElementType;
  /** Right-aligned meta beside the title (a count, "Live", a link). */
  meta?: ReactNode;
  /** Colour of the short rail by the cut corner. Default brand. */
  tone?: HudTone;
  /** Translucent fill + blur, for panels floating over art or the pitch. */
  glass?: boolean;
  /** Cut the top-left and bottom-right corners. Default true. */
  chamfer?: boolean;
  /** Padding preset. Default md (20px). */
  pad?: "none" | "sm" | "md" | "lg";
  /** The one panel that leads a screen: a step brighter, stronger rim, key light. */
  feature?: boolean;
};

const PAD = { none: "", sm: "p-3.5", md: "p-5", lg: "p-7" } as const;

/**
 * The v2 container: a chamfered panel with a lit edge (brighter toward the
 * top-left, where the floodlight comes from) and a short tone rail by the cut
 * corner. The chamfer lives on two background layers only, so content and
 * focus rings inside are never clipped.
 */
function HudPanel({
  title,
  titleAs: Title = "h3",
  meta,
  tone = "brand",
  glass = false,
  chamfer = true,
  pad = "md",
  feature = false,
  className,
  style,
  children,
  ...props
}: HudPanelProps) {
  const cut = chamfer ? "chamfer" : "rounded-panel";
  return (
    <section
      data-slot="hud-panel"
      data-feature={feature || undefined}
      className={cn(
        "relative isolate text-fg",
        PAD[pad],
        !chamfer && "rounded-panel",
        // Depth: a drop-shadow filter follows the chamfer (a box-shadow would be
        // rectangular). Not on glass: a filter would break the backdrop blur.
        !glass && "drop-shadow-[0_14px_22px_rgb(0_0_0/0.45)]",
        className,
      )}
      style={
        {
          ...(tone !== "none" && { "--hud-tone": TONE_VAR[tone] }),
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {/* Edge: a 1px rim, lit from the top-left. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10",
          feature
            ? "bg-[linear-gradient(155deg,var(--hud-tone,var(--brand-bright)),var(--hud-edge-strong)_22%,rgb(255_255_255/0.08)_60%,var(--hud-edge-strong))]"
            : "bg-[linear-gradient(155deg,var(--hud-edge-strong),var(--hud-edge)_28%,rgb(255_255_255/0.05)_62%,var(--hud-edge))]",
          cut,
        )}
      />
      {/* Fill, inset 1px with the same cut. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-px -z-10 [--cut:calc(var(--chamfer)-0.5px)]",
          glass
            ? "bg-glass backdrop-blur-md"
            : feature
              ? "bg-[radial-gradient(110%_80%_at_85%_0%,rgb(42_99_246/0.32),transparent_60%),linear-gradient(180deg,var(--surface-3),var(--surface-2)_45%,var(--surface))] shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]"
              : "bg-linear-to-b from-[color-mix(in_oklab,var(--surface-2),var(--surface)_35%)] to-surface shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
          cut,
        )}
      />
      {tone !== "none" && (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute top-0 h-0.5 w-10 bg-(--hud-tone) shadow-[0_0_10px_var(--hud-tone)]",
            chamfer ? "left-[calc(var(--chamfer)+10px)]" : "left-5",
          )}
        />
      )}
      {(title || meta) && (
        <header className="mb-4 flex items-baseline justify-between gap-3">
          {title && <Title className="hud-label text-fg">{title}</Title>}
          {meta && <div className="hud-label text-dim">{meta}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export { HudPanel };
