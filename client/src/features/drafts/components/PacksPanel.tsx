import { PackageOpenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { Meter } from "@/components/ui/Meter";

interface PacksPanelProps {
  progress: { opened: number; total: number };
  /** Label of a slot whose pack is open but hidden ("Back to pitch"), else null. */
  hiddenPack: string | null;
  onShowPack: () => void;
  className?: string;
}

/**
 * Beside the pitch while drafting: packs picked so far as a cell meter, how a pack works and
 * what the glows mean, and a way back into a pack left open.
 */
export default function PacksPanel({
  progress,
  hiddenPack,
  onShowPack,
  className,
}: PacksPanelProps) {
  return (
    <HudPanel title="Packs" titleAs="h2" tone="none" className={className}>
      <Meter
        label="Picked"
        value={progress.opened}
        max={progress.total}
        tone="brand"
        segments={progress.total}
        size="sm"
      />

      {hiddenPack ? (
        <Button variant="default" className="mt-4 w-full" onClick={onShowPack}>
          <PackageOpenIcon data-icon="inline-start" aria-hidden />
          Back to the {hiddenPack} pack
        </Button>
      ) : (
        <p className="mt-4 text-sm text-dim">
          Tap an empty slot to open its pack: five cards, pick one, no rerolls.
        </p>
      )}

      <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-dim">
        <li className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="size-2.5 bg-rank-gold shadow-[0_0_8px_var(--rank-gold)] [--cut:3px] chamfer"
          />
          86+ cards turn over with a gold burst
        </li>
        <li className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="size-2.5 bg-rank-elite shadow-[0_0_8px_var(--rank-elite)] [--cut:3px] chamfer"
          />
          90+ cards walk out first
        </li>
      </ul>
    </HudPanel>
  );
}
