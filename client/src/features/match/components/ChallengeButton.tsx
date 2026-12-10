import { Link } from "react-router";
import { SwordsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Squad } from "@/types";
import { isFullXi } from "../match";

/**
 * From the squad viewer to the match screen with this squad picked: as your XI if it's yours,
 * as the opponent if it isn't (signed-out visitors go through sign in). Hidden until the squad
 * has a full XI, since only full XIs can play.
 */
export default function ChallengeButton({ squad, isOwner }: { squad: Squad; isOwner: boolean }) {
  if (!isFullXi(squad)) return null;
  const to = isOwner ? `/match?home=${squad.id}` : `/match?away=${squad.id}`;
  return (
    <Button variant="outline" asChild>
      <Link to={to}>
        <SwordsIcon data-icon="inline-start" aria-hidden />
        {isOwner ? "Play match" : "Challenge"}
      </Link>
    </Button>
  );
}
