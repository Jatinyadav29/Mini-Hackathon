import { Link } from "react-router";
import { motion, useReducedMotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";
import { duration, ease, spring } from "@/lib/motion";

/** Any unknown path. Our own copy and art (no hotlinked background). */
export default function NotFound() {
  const reducedMotion = useReducedMotionConfig() ?? false;
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden bg-bg bg-floodlight px-(--space-gutter) py-20 font-ui text-fg">
      {/* Faint halfway line and centre circle, like the landing hero. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center opacity-60"
      >
        <span className="absolute inset-x-0 top-1/2 h-px bg-pitch-line" />
        <span className="size-72 rounded-full border border-pitch-line sm:size-96" />
      </div>

      <div className="relative flex max-w-md flex-col items-center gap-6 text-center">
        <motion.p
          aria-hidden
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", ...spring.thud }}
          className="font-num text-[clamp(96px,22vw,160px)] leading-none font-bold text-brand-bright nums-tabular drop-shadow-glow"
        >
          404
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.base, ease: ease.glide, delay: 0.1 }}
          className="space-y-2"
        >
          <h1 className="text-h2 display-sport">Offside</h1>
          <p className="text-body text-dim">
            This page doesn't exist, or it moved. Head back and pick up the play from there.
          </p>
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="volt" size="lg" asChild>
            <Link to="/">Go home</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/draft/play">Start a draft</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
