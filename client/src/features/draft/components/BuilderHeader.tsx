import { PencilIcon, RotateCcwIcon, SaveIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameButton } from "@/components/ui/GameButton";

interface BuilderHeaderProps {
  /** Small label over the name: "Free build", or "Remix" while remixing. */
  kicker?: string;
  name: string;
  onNameChange: (name: string) => void;
  /** All 11 slots are filled. */
  canSave: boolean;
  saving: boolean;
  onSave: () => void;
  canReset: boolean;
  onReset: () => void;
}

/**
 * The builder's title row: a "Free build" (or "Remix") kicker over the squad name, edited in place as a big
 * condensed title, and the screen's actions: Reset (secondary) and Save (the one volt key).
 */
export default function BuilderHeader({
  kicker = "Free build",
  name,
  onNameChange,
  canSave,
  saving,
  onSave,
  canReset,
  onReset,
}: BuilderHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        <h1 className="hud-label text-brand-bright">{kicker}</h1>
        <label className="group/name relative mt-2 flex max-w-full items-center gap-3">
          <span className="sr-only">Squad name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="My Dream XI"
            maxLength={40}
            className="peer field-sizing-content max-w-full min-w-[6ch] border-b-2 border-transparent bg-transparent pb-1 display-game text-4xl leading-none text-fg outline-none placeholder:text-faint hover:border-line-strong focus-visible:border-brand-bright sm:text-5xl"
          />
          <PencilIcon
            aria-hidden
            className="size-4.5 shrink-0 text-faint group-hover/name:text-dim peer-focus-visible:text-brand-bright"
          />
        </label>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={onReset} disabled={!canReset}>
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Reset
        </Button>
        <GameButton
          size="md"
          onClick={onSave}
          disabled={!canSave || saving}
          className="flex-1 sm:flex-none"
        >
          <SaveIcon aria-hidden />
          {saving ? "Saving…" : "Save squad"}
        </GameButton>
      </div>
    </header>
  );
}
