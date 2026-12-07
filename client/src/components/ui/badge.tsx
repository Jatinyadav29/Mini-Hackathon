import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const badgeVariants = cva(
  "group/badge inline-flex h-[22px] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-chip border border-transparent px-2 py-0.5 text-xs font-semibold whitespace-nowrap transition-[translate,scale,opacity,filter] duration-(--dur-fast) ease-swift focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/60 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "chamfer [--cut:7px] bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "chamfer [--cut:7px] bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "chamfer [--cut:7px] bg-danger-solid text-danger-fg focus-visible:ring-destructive/45 [a]:hover:shadow-glow-danger",
        volt: "chamfer [--cut:7px] bg-volt text-volt-fg [a]:hover:shadow-glow-volt",
        outline:
          "border-hud-edge bg-sunken/60 text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        // v2 rank / rarity fills (ink passes AA on each).
        bronze: "chamfer [--cut:7px] bg-rank-bronze text-[var(--rank-bronze-ink)]",
        silver: "chamfer [--cut:7px] bg-rank-silver text-[var(--rank-silver-ink)]",
        gold: "chamfer [--cut:7px] bg-rank-gold text-[var(--rank-gold-ink)]",
        elite: "chamfer [--cut:7px] bg-rank-elite text-[var(--rank-elite-ink)]",
        legend: "chamfer [--cut:7px] bg-rank-legend text-[var(--rank-legend-ink)]",
        ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-brand-bright underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
