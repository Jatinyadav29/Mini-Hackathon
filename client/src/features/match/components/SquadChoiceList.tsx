import type { ReactNode } from "react";
import { squadRank } from "@/features/squads/collection";
import type { Squad } from "@/types";
import { filledCount, isFullXi, SQUAD_SIZE } from "../match";
import SquadChoice from "./SquadChoice";

interface SquadChoiceListProps {
  /** Radio group name and accessible label. */
  name: string;
  label: string;
  squads: readonly Squad[];
  value: string | null;
  onChange: (id: string) => void;
  /** A squad that can't be picked here (the other side's choice), with the reason. */
  blocked?: { id: string; reason: string } | null;
  /** Show who made each squad (community squads). */
  showOwner?: boolean;
  /** Rows before the squads (Random opponent). */
  before?: ReactNode;
}

/**
 * Squads as a radio group. Squads without a full XI stay listed but can't be picked, with how
 * many players they have, so it's clear why.
 */
export default function SquadChoiceList({
  name,
  label,
  squads,
  value,
  onChange,
  blocked,
  showOwner = false,
  before,
}: SquadChoiceListProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid gap-2">
      {before}
      {squads.map((squad) => {
        const full = isFullXi(squad);
        const isBlocked = blocked?.id === squad.id;
        const parts = [
          squad.formation,
          showOwner ? `by ${squad.owner.name}` : `Chem ${squad.chemistry}`,
          !full && `${filledCount(squad)}/${SQUAD_SIZE} players`,
          isBlocked && blocked.reason,
        ].filter(Boolean);
        return (
          <SquadChoice
            key={squad.id}
            name={name}
            value={squad.id}
            checked={value === squad.id}
            onSelect={onChange}
            disabled={!full || isBlocked}
            title={squad.name}
            line={parts.join(" · ")}
            figure={squad.ovr}
            rank={squadRank(squad.ovr)}
          />
        );
      })}
    </div>
  );
}
