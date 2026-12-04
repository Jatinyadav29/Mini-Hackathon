import { useRef } from "react";
import { MotionConfig } from "motion/react";
import { useSession } from "@/features/auth/hooks/useSession";
import CardShowcase from "../components/CardShowcase";
import FinalCta from "../components/FinalCta";
import HeroSection from "../components/HeroSection";
import ModesSection from "../components/ModesSection";
import { useScrollReveal } from "../hooks/useScrollReveal";

/** `/`: the landing page. Lazy-loaded with GSAP; see HeroSection for the intro. */
export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { user, isPending } = useSession();
  const signedIn = Boolean(user);
  useScrollReveal(rootRef);

  // "user": cards and Motion follow the OS reduced-motion setting (Motion's default ignores it).
  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="bg-bg font-ui text-fg">
        <HeroSection signedIn={signedIn} sessionPending={isPending} />
        <ModesSection />
        <CardShowcase />
        <FinalCta signedIn={signedIn} />
      </div>
    </MotionConfig>
  );
}
