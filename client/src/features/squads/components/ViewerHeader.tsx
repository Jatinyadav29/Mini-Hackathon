import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Squad } from "@/types";

const MODE_KICKER: Record<Squad["mode"], string> = {
  free: "Free build",
  draft: "Draft squad",
  budget: "Budget squad",
};

interface ViewerHeaderProps {
  squad: Squad;
  isOwner: boolean;
  /** Where Back goes: the collection when signed in, home for share-link visitors. */
  backTo: string;
  /** Right-hand actions (like and remix keys). */
  actions?: ReactNode;
}

/**
 * The viewer's title row: Back, the squad's mode as the kicker, its name, then who made it and,
 * for a remix, a link to the squad it came from while that one is still visible.
 */
export default function ViewerHeader({ squad, isOwner, backTo, actions }: ViewerHeaderProps) {
  return (
    <header className="flex flex-wrap items-start gap-4">
      <Button
        variant="outline"
        size="icon"
        asChild
        className="mt-0.5 shrink-0"
        aria-label={backTo === "/collection" ? "Back to your collection" : "Go home"}
      >
        <Link to={backTo}>
          <ArrowLeftIcon aria-hidden />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <p className="hud-label text-brand-bright">{MODE_KICKER[squad.mode] ?? "Squad"}</p>
        <h1 className="mt-2 display-game text-4xl leading-none break-words text-fg sm:text-5xl">
          {squad.name}
        </h1>
        <p className="mt-2 hud-label text-dim">
          {squad.formation} · {new Date(squad.createdAt).toLocaleDateString()}
          {squad.mode === "budget" && squad.budget !== undefined && (
            <>
              {" "}
              ·{" "}
              <span className="text-rank-gold">
                {(squad.cost ?? 0).toLocaleString()} / {squad.budget.toLocaleString()} coins
              </span>
            </>
          )}
          {!isOwner && <> · by {squad.owner.name}</>}
        </p>
        {squad.remixSource && (
          <p className="mt-1.5 flex items-center gap-1.5 text-small text-dim">
            <Shuffle aria-hidden className="size-3.5 shrink-0 text-faint" />
            <span className="min-w-0">
              Remixed from{" "}
              <Link
                to={`/squad/${squad.remixSource.id}`}
                className="font-medium text-fg underline decoration-line-strong underline-offset-4 hover:decoration-brand-bright"
              >
                {squad.remixSource.name}
              </Link>
              {squad.remixSource.owner && <> by {squad.remixSource.owner.name}</>}
            </span>
          </p>
        )}
      </div>
      {actions && (
        <div className="flex w-full shrink-0 flex-wrap gap-2 pl-14 sm:mt-1 sm:w-auto sm:pl-0">
          {actions}
        </div>
      )}
    </header>
  );
}
