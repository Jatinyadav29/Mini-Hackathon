import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Player } from "@/types";

const NONE = "none";

interface CaptainMenuProps {
  /** Players on the pitch, in the order to list them. */
  players: Player[];
  /** The captain's player id. */
  value: string | null;
  onChange: (playerId: string | null) => void;
  disabled?: boolean;
  /** Extra classes for the trigger (e.g. full width in a panel). */
  className?: string;
}

/** Picks the squad captain, whose card renders as Halftone. */
export default function CaptainMenu({
  players,
  value,
  onChange,
  disabled,
  className,
}: CaptainMenuProps) {
  const captain = players.find((p) => p.id === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled || players.length === 0}>
        {/* Named by its visible text plus hidden context (WCAG 2.5.3, label in name). */}
        <Button variant="outline" className={className}>
          <span
            aria-hidden
            className="flex size-5 items-center justify-center rounded-full bg-volt font-num text-[0.65rem] font-bold text-volt-fg"
          >
            C
          </span>
          {captain && <span className="sr-only">Captain: </span>}
          <span className="max-w-32 truncate font-semibold">{captain?.name ?? "No captain"}</span>
          <ChevronDown data-icon="inline-end" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        <DropdownMenuLabel>Captain (Halftone card)</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={captain ? captain.id : NONE}
          onValueChange={(next) => onChange(next === NONE ? null : next)}
        >
          <DropdownMenuRadioItem value={NONE}>No captain</DropdownMenuRadioItem>
          <DropdownMenuSeparator />
          {players.map((player) => (
            <DropdownMenuRadioItem key={player.id} value={player.id}>
              <span className="truncate">{player.name}</span>
              <span className="ml-auto font-num text-xs text-muted-foreground">
                {player.positions[0]} {player.rating}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
