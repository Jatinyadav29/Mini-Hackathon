import PageFallback from "@/components/feedback/PageFallback";

/** Shown by the route guards while the session is restored on page load. */
export default function SessionSplash() {
  return <PageFallback label="Loading your session…" />;
}
