import { useState } from "react";
import { LoaderCircle, RotateCcw } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/api";
import { startDraft } from "../api/draftsApi";
import CaptainStage from "../components/CaptainStage";
import DraftingStage from "../components/DraftingStage";
import StartScreen from "../components/StartScreen";
import { useCurrentDraft } from "../hooks/useCurrentDraft";
import { useDraftMutation } from "../hooks/useDraftMutation";

/** `/draft/play`: draft mode. Resumes the draft in progress, if any (the server keeps it 24h). */
export default function DraftPlay() {
  const { data: draft, isPending, error, refetch } = useCurrentDraft();
  const start = useDraftMutation(() => startDraft());
  const [confirmRestart, setConfirmRestart] = useState(false);
  const startError = start.error ? getApiError(start.error).message : null;

  const restart = () => start.mutate(undefined, { onSettled: () => setConfirmRestart(false) });

  let body;
  if (isPending) {
    body = (
      <p className="flex items-center justify-center gap-2 py-24 text-sm text-dim" role="status">
        <LoaderCircle className="size-4 animate-spin" aria-hidden /> Loading draft…
      </p>
    );
  } else if (error) {
    body = <ApiErrorView error={error} onRetry={() => void refetch()} />;
  } else if (!draft) {
    body = (
      <StartScreen onStart={() => start.mutate()} pending={start.isPending} error={startError} />
    );
  } else {
    body = (
      <>
        <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
          {confirmRestart ? (
            <>
              <span className="text-dim">Abandon this draft and start over?</span>
              <Button size="sm" variant="ghost" onClick={() => setConfirmRestart(false)}>
                Keep drafting
              </Button>
              <Button size="sm" variant="destructive" onClick={restart} disabled={start.isPending}>
                {start.isPending ? "Starting…" : "Start over"}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setConfirmRestart(true)}>
              <RotateCcw aria-hidden /> New draft
            </Button>
          )}
        </div>
        {startError && (
          <p role="alert" className="text-right text-sm font-semibold text-danger">
            {startError}
          </p>
        )}
        {draft.status === "captain" ? (
          <CaptainStage key={draft.id} draft={draft} />
        ) : (
          <DraftingStage key={draft.id} draft={draft} />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-bg px-3 pt-4 pb-24 font-ui text-fg sm:px-6 sm:pt-6 md:px-8">
      <div className="mx-auto max-w-7xl space-y-4">{body}</div>
    </div>
  );
}
