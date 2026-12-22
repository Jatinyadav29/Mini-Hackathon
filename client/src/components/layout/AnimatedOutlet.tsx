import { Suspense, useEffect, useRef, useState } from "react";
import { useLocation, useNavigationType, useOutlet } from "react-router";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import PageFallback from "@/components/feedback/PageFallback";
import RouteErrorBoundary from "@/components/feedback/RouteErrorBoundary";
import { duration, ease } from "@/lib/motion";
import { routeTransitionKey } from "./routeKey";

/**
 * The route's page with a short cross-route transition: the old page fades out
 * (`fast`), then the new one rises in (`base`, glide). Under reduced motion it only
 * fades. Keyed by path, so query-string changes (filters, playground toggles) don't
 * replay it; sign in and sign up share a key (one screen, two tabs). The page a visit lands on appears at once (its own intro plays).
 */
export default function AnimatedOutlet() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const outlet = useOutlet();
  const reducedMotion = useReducedMotionConfig() ?? false;
  // The entry the visit started on. Not `initial={false}` on AnimatePresence: that also
  // blocks every Motion entrance and loop inside the first page.
  const [landingKey] = useState(location.key);
  // Read when the old page has gone, by then it holds the type of the latest navigation.
  const navigationTypeRef = useRef(navigationType);
  useEffect(() => {
    navigationTypeRef.current = navigationType;
  }, [navigationType]);

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => {
        // New pages start at the top; back/forward leaves the browser's own restore alone.
        if (navigationTypeRef.current !== "POP") window.scrollTo(0, 0);
      }}
    >
      <motion.div
        key={routeTransitionKey(location.pathname)}
        initial={location.key === landingKey ? false : { opacity: 0, y: reducedMotion ? 0 : 12 }}
        animate={{ opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.glide } }}
        exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.swift } }}
      >
        <RouteErrorBoundary>
          <Suspense fallback={<PageFallback />}>{outlet}</Suspense>
        </RouteErrorBoundary>
      </motion.div>
    </AnimatePresence>
  );
}
