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
      <p data-reveal className="text-micro text-brand-bright uppercase">
        {eyebrow}
      </p>
      <h2 id={id} data-split className="mt-3 text-h1 display-sport text-fg">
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
