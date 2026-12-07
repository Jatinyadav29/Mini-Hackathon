import { ChevronDown, Palette } from "lucide-react";
import { CARD_VARIANTS, SQUAD_CARD_THEMES } from "@/components/cards/cardVariants";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SquadCardTheme } from "@/types";

/** What the theme stands for in the game, where it has a meaning beyond its look. */
const HINTS: Partial<Record<SquadCardTheme, string>> = {
  auto: "Each player's own card",
  neon: "In-Form",
  marble: "Icon",
  frost: "Future Star",
  nation: "Nation colours",
};

const themeLabel = (theme: SquadCardTheme) =>
  theme === "auto" ? "Auto" : CARD_VARIANTS[theme].label;

interface CardThemeMenuProps {
  value: SquadCardTheme;
  onChange: (theme: SquadCardTheme) => void;
  disabled?: boolean;
  /** Extra classes for the trigger (e.g. full width in a panel). */
  className?: string;
}

/** Squad card theme picker (CARD_DESIGNS.md → Themed variant rules). */
export default function CardThemeMenu({
  value,
  onChange,
  disabled,
  className,
}: CardThemeMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <Button
          variant="outline"
          className={className}
          aria-label={`Card theme: ${themeLabel(value)}`}
        >
          <Palette data-icon="inline-start" aria-hidden />
          <span className="text-muted-foreground">Cards</span>
          <span className="font-semibold">{themeLabel(value)}</span>
          <ChevronDown data-icon="inline-end" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-60">
        <DropdownMenuLabel>Card theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onChange(next as SquadCardTheme)}
        >
          {SQUAD_CARD_THEMES.map((theme) => (
            <DropdownMenuRadioItem key={theme} value={theme}>
              <span>{themeLabel(theme)}</span>
              {HINTS[theme] && (
                <span className="ml-auto text-xs text-muted-foreground">{HINTS[theme]}</span>
              )}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
