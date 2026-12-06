import { motion } from "motion/react";
import { LoaderCircle } from "lucide-react";
import { duration } from "@/lib/motion";

interface PageFallbackProps {
  /** Read by screen readers. */
  label?: string;
}

/**
 * A page that isn't ready yet: a lazy chunk downloading, the session being restored.
 * The spinner fades in after a beat, so a fast load shows only the page colour.
 */
export default function PageFallback({ label = "Loading page…" }: PageFallbackProps) {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-bg" role="status">
      <motion.span
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4, duration: duration.base }}
      >
        <LoaderCircle className="size-7 animate-spin text-brand-bright" />
      </motion.span>
      <span className="sr-only">{label}</span>
    </div>
  );
}
