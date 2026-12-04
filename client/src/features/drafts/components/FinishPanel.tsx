import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SquadVisibility } from "@/types";

interface FinishPanelProps {
  pending: boolean;
  error?: string | null;
  onFinish: (name: string, visibility: SquadVisibility) => void;
}

/** All 11 picked: name the squad and save it (a `draft`-mode squad). */
export default function FinishPanel({ pending, error, onFinish }: FinishPanelProps) {
  const [name, setName] = useState("Draft XI");
  const [isPublic, setIsPublic] = useState(false);

  return (
    <form
      data-testid="finish-panel"
      className="flex flex-col gap-4 rounded-panel border border-volt/40 bg-surface p-4 sm:flex-row sm:items-end sm:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onFinish(name.trim(), isPublic ? "public" : "private");
      }}
    >
      <div className="flex-1 space-y-1.5">
        <label
          htmlFor="draft-name"
          className="text-xs font-semibold tracking-wider text-brand-bright uppercase"
        >
          Squad name
        </label>
        <Input
          id="draft-name"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-dim">
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="size-4 accent-(--color-brand)"
        />
        Public (anyone with the link)
      </label>
      <Button type="submit" variant="volt" size="lg" disabled={pending || !name.trim()}>
        {pending ? "Saving…" : "Save squad"}
      </Button>
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger sm:basis-full">
          {error}
        </p>
      )}
    </form>
  );
}
