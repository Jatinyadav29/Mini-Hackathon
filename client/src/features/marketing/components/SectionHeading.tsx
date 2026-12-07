import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Eyebrow, a big slanted title that splits in on scroll, and an optional line of copy. */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p data-reveal className="hud-label text-brand-bright">
        {eyebrow}
      </p>
      <h2
        id={id}
        data-split
        className="mt-3 display-game text-5xl leading-[0.9] text-fg sm:text-6xl"
      >
        {title}
      </h2>
      {children && (
        <p data-reveal className="mt-4 text-body text-dim">
          {children}
        </p>
      )}
    </div>
  );
}
