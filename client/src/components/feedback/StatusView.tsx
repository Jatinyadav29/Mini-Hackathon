import type { ReactNode } from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tone = "empty" | "error";

interface StatusViewProps {
  tone: Tone;
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  /** Buttons under the text. One volt (or default) action, at most one quieter one. */
  actions?: ReactNode;
  /** `page` fills a page body; `inline` sits inside a panel or sheet. */
  size?: "page" | "inline";
  className?: string;
}

const GLYPH_TONE: Record<Tone, string> = {
  empty: "text-brand-bright bg-brand-soft ring-brand/25",
  error: "text-danger bg-danger-solid/12 ring-danger/25",
};

/**
 * Empty and error states (DESIGN.md "States"): a glyph, a title, one line of why,
 * and what to do next. The empty glyph bobs while shown; the error glyph pops in once.
 * Both are transforms, so MotionConfig's reduced-motion setting turns them off.
 */
export default function StatusView({
  tone,
  icon: Icon,
  title,
  description,
  actions,
  size = "page",
  className,
}: StatusViewProps) {
  const page = size === "page";
  // Start in place under reduced motion, or the first frame shows the offset.
  const reducedMotion = useReducedMotionConfig() ?? false;
  return (
    <motion.div
      role={tone === "error" ? "alert" : "status"}
      data-status={tone}
      initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease: ease.glide }}
      className={cn(
        "mx-auto flex max-w-md flex-col items-center text-center font-ui",
        page ? "gap-5 px-4 py-20 sm:py-28" : "gap-3 py-14",
        className,
      )}
    >
      <motion.span
        aria-hidden
        className={cn(
          "grid place-items-center rounded-full ring-1",
          page ? "size-16" : "size-12",
          GLYPH_TONE[tone],
        )}
        {...(tone === "empty"
          ? {
              animate: { y: [0, -4, 0] },
              transition: { duration: 3.2, ease: "easeInOut", repeat: Infinity },
            }
          : {
              initial: { scale: reducedMotion ? 1 : 0.6 },
              animate: { scale: 1 },
              transition: { type: "spring", ...spring.thud },
            })}
      >
        <Icon className={page ? "size-7" : "size-5"} />
      </motion.span>
      <div className="space-y-1.5">
        <p className={cn("text-fg", page ? "text-h3" : "text-title")}>{title}</p>
        {description && (
          <p className={cn("text-dim", page ? "text-body" : "text-small")}>{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </motion.div>
  );
}
