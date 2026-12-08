import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import { HammerIcon, PackageOpenIcon, Shirt } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import FormAlert from "@/components/feedback/FormAlert";
import StatusView from "@/components/feedback/StatusView";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";
import { StatReadout } from "@/components/ui/StatReadout";
import { getApiError } from "@/lib/api";
import { duration, ease, stagger } from "@/lib/motion";
import { squadChemistry, squadPlayers } from "@/lib/squad";
import { SortRail } from "@/components/ui/SortRail";
import { SQUAD_SORTS, sortSquads, type SquadSort } from "../collection";
import SquadCardSkeleton from "../components/SquadCardSkeleton";
import SquadTile from "../components/SquadTile";
import { useDeleteSquad } from "../hooks/useDeleteSquad";
import { useMySquads } from "../hooks/useMySquads";

/** Menu boot (DESIGN.md): tiles rise 18px and fade in, one after another. */
const boot: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.menu } },
};
const tile: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.glide } },
};

const GRID = "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3";

/** `/collection`: the player's saved squads as collectible tiles, sortable, newest first. */
export default function Collection() {
  const squads = useMySquads();
  const deleteSquad = useDeleteSquad();
  const [sort, setSort] = useState<SquadSort>("newest");

  // Live chemistry, so squads saved before chemistry existed (stored 0) show and sort by their
  // real value, the same number the viewer shows.
  const saved = useMemo(
    () =>
      (squads.data ?? []).map((squad) => ({
        ...squad,
        chemistry: squadChemistry(squad.formation, squadPlayers(squad)).total,
      })),
    [squads.data],
  );
  const sorted = useMemo(() => sortSquads(saved, sort), [saved, sort]);
  const bestOvr = saved.reduce((best, s) => Math.max(best, s.ovr), 0);
  const deleteError = deleteSquad.error ? getApiError(deleteSquad.error).message : null;

  return (
    <div className="bg-stage font-ui">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-12 sm:pt-8">
        <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="hud-label text-brand-bright">My squads</p>
            <h1 className="mt-2 display-game text-4xl leading-none text-fg sm:text-5xl">
              Collection
            </h1>
          </div>

          <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            {saved.length > 0 && (
              <div className="flex gap-6">
                <StatReadout label="Squads" value={saved.length} size="sm" />
                <StatReadout label="Best OVR" value={bestOvr} tone="gold" size="sm" />
              </div>
            )}
            <div className="flex items-center gap-3">
              <Button variant="secondary" asChild>
                <Link to="/draft">
                  <HammerIcon data-icon="inline-start" aria-hidden />
                  Free build
                </Link>
              </Button>
              <GameButton size="md" asChild>
                <Link to="/draft/play">
                  <PackageOpenIcon aria-hidden />
                  New draft
                </Link>
              </GameButton>
            </div>
          </div>
        </header>

        {saved.length > 1 && (
          <SortRail options={SQUAD_SORTS} value={sort} onChange={setSort} className="mt-6" />
        )}

        {deleteError && (
          <div className="mt-4">
            <FormAlert message={deleteError} />
          </div>
        )}

        <div className="mt-6">
          {squads.isPending ? (
            <ul role="status" aria-label="Loading your squads" className={GRID}>
              {Array.from({ length: 3 }, (_, i) => (
                <SquadCardSkeleton key={i} />
              ))}
            </ul>
          ) : squads.isError ? (
            <ApiErrorView error={squads.error} onRetry={() => void squads.refetch()} />
          ) : sorted.length > 0 ? (
            <motion.ul
              aria-label="Saved squads"
              className={GRID}
              variants={boot}
              initial="hidden"
              animate="show"
            >
              {sorted.map((squad) => (
                <SquadTile
                  key={squad.id}
                  squad={squad}
                  variants={tile}
                  deleting={deleteSquad.isPending && deleteSquad.variables === squad.id}
                  onDelete={() => deleteSquad.mutate(squad.id)}
                />
              ))}
            </motion.ul>
          ) : (
            <StatusView
              tone="empty"
              icon={Shirt}
              title="No squads yet"
              description="Draft an XI from packs or build one freely, then save it to find it here."
              actions={
                <>
                  <Button variant="volt" size="lg" asChild>
                    <Link to="/draft/play">Start a draft</Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link to="/draft">Free build</Link>
                  </Button>
                </>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
