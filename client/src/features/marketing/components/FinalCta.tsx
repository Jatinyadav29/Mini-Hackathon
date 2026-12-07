import { Link } from "react-router";
import { PlayIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { heroAction } from "../hub";

/** Closing panel for signed-out visitors: one line, one volt key (sign up). */
export default function FinalCta() {
  const action = heroAction(false);
  return (
    <section
      aria-labelledby="final-title"
      className="mx-auto max-w-page px-(--space-gutter) pt-(--space-section) pb-(--space-section)"
    >
      <div data-reveal>
        <HudPanel tone="volt" pad="none" className="overflow-hidden">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-px -z-[5] bg-floodlight chamfer"
          />
          <div className="px-6 py-14 text-center sm:px-12 sm:py-20">
            <h2
              id="final-title"
              data-split
              className="mx-auto max-w-[16ch] display-game text-5xl leading-[0.9] text-fg sm:text-6xl"
            >
              Kick-off is eleven packs away
            </h2>
            <p className="mx-auto mt-4 max-w-md text-body text-dim">
              Free to play. Your squads are saved to your account and ready to share.
            </p>
            <GameButton asChild size="lg" className="mt-8">
              <Link to={action.to}>
                <PlayIcon aria-hidden /> {action.label}
              </Link>
            </GameButton>
          </div>
        </HudPanel>
      </div>
    </section>
  );
}
