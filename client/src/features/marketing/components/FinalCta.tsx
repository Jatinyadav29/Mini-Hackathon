import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { landingCtas } from "../showcase";

interface FinalCtaProps {
  signedIn: boolean;
}

/** Closing band: one line, one volt button. */
export default function FinalCta({ signedIn }: FinalCtaProps) {
  const { primary } = landingCtas(signedIn);
  return (
    <section
      aria-labelledby="final-title"
      className="mx-auto max-w-page px-(--space-gutter) pt-(--space-section) pb-(--space-section)"
    >
      <div
        data-reveal
        className="relative isolate overflow-hidden rounded-sheet border border-line bg-surface px-6 py-14 text-center shadow-e2 sm:px-12 sm:py-20"
      >
        <div aria-hidden className="absolute inset-0 -z-10 bg-floodlight" />
        <h2
          id="final-title"
          data-split
          className="mx-auto max-w-[16ch] text-h1 display-sport text-fg"
        >
          Kick-off is eleven packs away
        </h2>
        <p className="mx-auto mt-4 max-w-md text-body text-dim">
          Free to play. Your squads are saved to your account and ready to share.
        </p>
        <Button asChild variant="volt" size="lg" className="mt-8">
          <Link to={primary.to}>
            {primary.label} <ArrowRight data-icon="inline-end" aria-hidden />
          </Link>
        </Button>
      </div>
    </section>
  );
}
