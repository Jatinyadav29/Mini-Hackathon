import { Link } from "react-router";
import { LoaderCircle } from "lucide-react";
import ApiErrorView from "@/components/feedback/ApiErrorView";
import { getApiError } from "@/lib/api";
import { startDraft } from "../api/draftsApi";
import CaptainStage from "../components/CaptainStage";
import DraftHeader from "../components/DraftHeader";
import DraftingStage from "../components/DraftingStage";
import StartScreen from "../components/StartScreen";
import { draftStep, packProgress } from "../draftPlay";
import { useCurrentDraft } from "../hooks/useCurrentDraft";
import { useDraftMutation } from "../hooks/useDraftMutation";

/** `/draft/play`: draft mode. Resumes the draft in progress, if any (the server keeps it 24h). */
export default function DraftPlay() {
  const { data: draft, isPending, error, refetch } = useCurrentDraft();
  const start = useDraftMutation(() => startDraft());
  const startError = start.error ? getApiError(start.error).message : null;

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
      <div className="space-y-6">
        <DraftHeader
          step={draftStep(draft)}
          packs={packProgress(draft)}
          restarting={start.isPending}
          restartError={startError}
          onRestart={(done) => start.mutate(undefined, { onSettled: done })}
        />
        {draft.status === "captain" ? (
          <CaptainStage key={draft.id} draft={draft} />
        ) : (
          <DraftingStage key={draft.id} draft={draft} />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stage font-ui text-fg">
      <div className="mx-auto max-w-page px-(--space-gutter) pt-6 pb-24 sm:pt-8 md:pb-12">
        <div className="mb-4 text-right">
          <Link className="hud-label text-volt underline underline-offset-4" to="/draft/live">
            Play multiplayer snake draft →
          </Link>
        </div>
        {body}
      </div>
    </div>
  );
}
