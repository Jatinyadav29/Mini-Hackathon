import {
  cloneElement,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type Variant = "volt" | "brand" | "secondary" | "danger";
type Size = "md" | "lg" | "xl";

/** Face (gradient fill), underside (the 3D edge below it) and ink per variant. */
const VARIANT: Record<Variant, { face: string; edge: string; glow: string }> = {
  volt: {
    face: "bg-linear-to-b from-[color-mix(in_oklab,var(--volt),white_22%)] to-volt text-volt-fg",
    edge: "bg-(--volt-edge)",
    glow: "group-hover/game:drop-shadow-[0_0_14px_rgb(212_255_58/0.45)]",
  },
  brand: {
    face: "bg-linear-to-b from-brand to-[color-mix(in_oklab,var(--brand),var(--brand-edge)_45%)] text-brand-fg",
    edge: "bg-(--brand-edge)",
    glow: "group-hover/game:drop-shadow-[0_0_14px_rgb(42_99_246/0.6)]",
  },
  secondary: {
    face: "bg-linear-to-b from-surface-3 to-surface-2 text-fg shadow-[inset_0_0_0_1px_var(--hud-edge)] group-hover/game:shadow-[inset_0_0_0_1px_var(--hud-edge-strong)]",
    edge: "bg-sunken",
    glow: "group-hover/game:drop-shadow-[0_0_12px_rgb(111_155_255/0.35)]",
  },
  danger: {
    face: "bg-linear-to-b from-danger-solid to-[color-mix(in_oklab,var(--danger-solid),var(--danger-edge)_35%)] text-danger-fg",
    edge: "bg-(--danger-edge)",
    glow: "group-hover/game:drop-shadow-[0_0_14px_rgb(214_28_69/0.55)]",
  },
};

const SIZE: Record<Size, string> = {
  md: "h-11 px-6 text-lg gap-2 [--cut:var(--chamfer-sm)] [&_svg]:size-4.5",
  lg: "h-14 px-8 text-[1.375rem] gap-2.5 [--cut:10px] [&_svg]:size-5",
  xl: "h-16 px-10 text-[1.625rem] gap-3 [--cut:var(--chamfer)] [&_svg]:size-6",
};

type GameButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  /** Render the single child element (e.g. a router Link) as the button. */
  asChild?: boolean;
};

/**
 * The v2 "press start" button: chamfered, condensed italic caps, a pressable
 * face over a 4px underside. Hover lifts the face and sweeps a shine across;
 * press pushes it down onto the edge. Use one per screen for the main action
 * (volt), brand/secondary for the rest. Under reduced motion the face never
 * moves and the shine is off.
 */
function GameButton({
  variant = "volt",
  size = "lg",
  asChild = false,
  className,
  children,
  ...props
}: GameButtonProps) {
  const v = VARIANT[variant];
  const rootClass = cn(
    "group/game hud-shine-host relative isolate inline-flex shrink-0 cursor-pointer select-none items-center justify-center pb-1 whitespace-nowrap outline-none",
    "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
    "disabled:pointer-events-none disabled:opacity-60 disabled:saturate-0 aria-disabled:pointer-events-none aria-disabled:opacity-60 aria-disabled:saturate-0",
    "transition-[filter] duration-(--dur-fast)",
    v.glow,
    SIZE[size],
    className,
  );

  const layers = (content: ReactNode) => (
    <>
      <span aria-hidden className={cn("absolute inset-x-0 top-1 bottom-0 -z-10 chamfer", v.edge)} />
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 bottom-1 -z-10 overflow-hidden shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] chamfer",
          "transition-transform duration-(--dur-instant) ease-swift group-hover/game:-translate-y-0.5 group-active/game:translate-y-1",
          "motion-reduce:transition-none motion-reduce:group-hover/game:translate-y-0 motion-reduce:group-active/game:translate-y-0",
          v.face,
        )}
      >
        <span className="hud-shine" />
      </span>
      <span
        className={cn(
          "relative inline-flex items-center gap-[inherit] display-game leading-none",
          "transition-transform duration-(--dur-instant) ease-swift group-hover/game:-translate-y-0.5 group-active/game:translate-y-1",
          "motion-reduce:transition-none motion-reduce:group-hover/game:translate-y-0 motion-reduce:group-active/game:translate-y-0",
          v.face.split(" ").filter((c) => c.startsWith("text-")),
          "[&_svg]:shrink-0",
        )}
      >
        {content}
      </span>
    </>
  );

  if (asChild && isValidElement(children)) {
    const child = children as ReactElement<{ className?: string; children?: ReactNode }>;
    return cloneElement(child, {
      ...props,
      "data-slot": "game-button",
      className: cn(rootClass, child.props.className),
      children: layers(child.props.children),
    } as Record<string, unknown>);
  }

  return (
    <button data-slot="game-button" type="button" className={rootClass} {...props}>
      {layers(children)}
    </button>
  );
}

export { GameButton };
