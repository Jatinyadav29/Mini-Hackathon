import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { CheckIcon, GlobeIcon, Link2Icon, LockIcon, Share2Icon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { Input } from "@/components/ui/input";
import { getApiError } from "@/lib/api";
import { squadShareUrl } from "@/lib/shareLinks";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Squad, SquadVisibility } from "@/types";
import { useUpdateSquad } from "../hooks/useUpdateSquad";

const OPTIONS: { id: SquadVisibility; label: string; icon: typeof LockIcon }[] = [
  { id: "private", label: "Private", icon: LockIcon },
  { id: "public", label: "Public", icon: GlobeIcon },
];

/**
 * Owner-only share UI: a Private | Public rail, then (public) the link in a read-only field with
 * Copy, plus the system share sheet where the browser has one (phones).
 */
export default function SharePanel({ squad, className }: { squad: Squad; className?: string }) {
  const update = useUpdateSquad(squad.id);
  const railId = useId();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const isPublic = squad.visibility === "public";
  const url = squadShareUrl(squad.id);
  const canShare = typeof navigator.share === "function";

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopyFailed(false);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
    }
  };

  const shareLink = () => {
    // A dismissed share sheet rejects with AbortError: nothing to report.
    navigator.share({ title: squad.name, url }).catch(() => {});
  };

  const error = update.error
    ? getApiError(update.error).message
    : copyFailed
      ? "Couldn't copy. Select the link and copy it yourself."
      : null;

  return (
    <HudPanel title="Share" titleAs="h2" tone="none" className={className}>
      <div role="group" aria-label="Who can view" className="relative isolate">
        <span aria-hidden className="absolute inset-0 -z-20 bg-sunken [--cut:10px] chamfer" />
        <div className="grid grid-cols-2 gap-0.5 p-1">
          {OPTIONS.map(({ id, label, icon: Icon }) => {
            const selected = squad.visibility === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={selected}
                disabled={update.isPending}
                onClick={() => !selected && update.mutate({ visibility: id })}
                className={cn(
                  "relative isolate flex h-9 cursor-pointer items-center justify-center gap-2 hud-label outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset disabled:cursor-wait",
                  selected ? "text-fg" : "text-dim hover:text-fg",
                )}
              >
                {selected && (
                  <motion.span
                    layoutId={`visibility-${railId}`}
                    transition={{ type: "spring", ...spring.snap }}
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:7px] chamfer"
                  >
                    <span
                      className={cn(
                        "absolute inset-x-2 bottom-0 h-0.5",
                        id === "public"
                          ? "bg-volt shadow-[0_0_10px_var(--volt)]"
                          : "bg-brand-bright shadow-[0_0_10px_var(--brand-bright)]",
                      )}
                    />
                  </motion.span>
                )}
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-small text-dim">
        {isPublic
          ? "Anyone with the link can view this squad."
          : "Only you can see this squad. Make it public to get a share link."}
      </p>

      {isPublic && (
        <div className="mt-4 space-y-2">
          <label htmlFor={`${railId}-link`} className="block hud-label text-dim">
            Share link
          </label>
          <Input
            id={`${railId}-link`}
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="text-dim md:text-xs"
          />
          <div className="flex gap-2">
            <Button variant="volt" className="flex-1" onClick={() => void copyLink()}>
              {copied ? (
                <CheckIcon data-icon="inline-start" aria-hidden />
              ) : (
                <Link2Icon data-icon="inline-start" aria-hidden />
              )}
              {copied ? "Copied" : "Copy link"}
            </Button>
            {canShare && (
              <Button variant="secondary" onClick={shareLink}>
                <Share2Icon data-icon="inline-start" aria-hidden />
                Share
              </Button>
            )}
          </div>
          <span role="status" className="sr-only">
            {copied ? "Link copied" : ""}
          </span>
        </div>
      )}

      {error && (
        <div className="mt-3">
          <FormAlert message={error} />
        </div>
      )}
    </HudPanel>
  );
}
