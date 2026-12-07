import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[translate,scale,opacity,filter] duration-(--dur-fast) ease-swift outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/60 hover:not-aria-[haspopup]:-translate-y-px active:not-aria-[haspopup]:translate-y-px motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // v2: fills darken toward a 2px "underside" edge, like a pressable game key.
        default:
          "chamfer [--cut:11px] focus-visible:ring-inset hover:brightness-110 bg-primary bg-linear-to-b from-primary to-[color-mix(in_oklab,var(--brand),var(--brand-edge)_45%)] text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-2px_0_var(--brand-edge)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-2px_0_var(--brand-edge)]",
        volt: "chamfer [--cut:11px] focus-visible:ring-inset focus-visible:ring-volt-fg/50 hover:brightness-105 bg-volt bg-linear-to-b from-volt to-[color-mix(in_oklab,var(--volt),var(--volt-edge)_35%)] font-semibold text-volt-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-2px_0_var(--volt-edge)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-2px_0_var(--volt-edge)]",
        outline:
          "border-border bg-background shadow-e1 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-line-strong dark:bg-sunken/60 dark:hover:border-hud-edge-strong dark:hover:bg-surface-2",
        secondary:
          "chamfer [--cut:11px] focus-visible:ring-inset bg-secondary text-secondary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.06),inset_0_0_0_1px_var(--hud-edge)] hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_0_0_1px_var(--hud-edge-strong)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "chamfer [--cut:11px] focus-visible:ring-inset hover:brightness-110 bg-danger-solid bg-linear-to-b from-danger-solid to-[color-mix(in_oklab,var(--danger-solid),var(--danger-edge)_35%)] text-danger-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-2px_0_var(--danger-edge)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-2px_0_var(--danger-edge)] focus-visible:border-danger focus-visible:ring-danger/45",
        link: "text-brand-bright underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-10 gap-1.5 px-4 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-control),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[min(var(--radius-control),10px)] px-2.5 in-data-[slot=button-group]:rounded-control has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-12 gap-2 px-6 text-body has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-10",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-control),8px)] in-data-[slot=button-group]:rounded-control [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-control),10px)] in-data-[slot=button-group]:rounded-control",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
