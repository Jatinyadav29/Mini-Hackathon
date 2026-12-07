import { useState } from "react";
import { SaveIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import { GameButton } from "@/components/ui/GameButton";
import { HudPanel } from "@/components/ui/HudPanel";
import { Input } from "@/components/ui/input";
import type { SquadVisibility } from "@/types";

interface FinishPanelProps {
  pending: boolean;
  error?: string | null;
  onFinish: (name: string, visibility: SquadVisibility) => void;
  className?: string;
}

/** All 11 picked: name the squad and save it (a `draft`-mode squad). Holds the screen's volt key. */
export default function FinishPanel({ pending, error, onFinish, className }: FinishPanelProps) {
  const [name, setName] = useState("Draft XI");
  const [isPublic, setIsPublic] = useState(false);

  return (
    <HudPanel tone="volt" title="Save squad" titleAs="h2" className={className}>
      <form
        data-testid="finish-panel"
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onFinish(name.trim(), isPublic ? "public" : "private");
        }}
      >
        <div className="space-y-1.5">
          <label htmlFor="draft-name" className="hud-label text-dim">
            Squad name
          </label>
          <Input
            id="draft-name"
            value={name}
            maxLength={40}
            className="h-12"
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-dim">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="size-4 accent-(--color-volt)"
          />
          Public (anyone with the link)
        </label>
        <FormAlert message={error} />
        <GameButton type="submit" size="md" disabled={pending || !name.trim()} className="w-full">
          <SaveIcon aria-hidden />
          {pending ? "Saving…" : "Save squad"}
        </GameButton>
      </form>
    </HudPanel>
  );
}
