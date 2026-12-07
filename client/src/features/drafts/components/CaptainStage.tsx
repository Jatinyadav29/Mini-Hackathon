import { useState } from "react";
import { playCue } from "@/features/sound/engine";
import { getApiError } from "@/lib/api";
import type { Draft, Player } from "@/types";
import { chooseCaptain } from "../api/draftsApi";
import { useDraftMutation } from "../hooks/useDraftMutation";
import CaptainSetup from "./CaptainSetup";
import PackReveal from "./PackReveal";

/** Draft status "captain": the captain pack, then formation + captain slot. */
export default function CaptainStage({ draft }: { draft: Draft }) {
  const [choice, setChoice] = useState<Player | null>(null);
  // The pack plays once; coming back from the formation step shows it face up.
  const [seen, setSeen] = useState(false);
  const confirm = useDraftMutation(chooseCaptain);
  const error = confirm.error ? getApiError(confirm.error).message : null;

  if (!choice) {
    return (
      <PackReveal
        kicker="Captain pack"
        title="Choose your captain"
        subtitle="Five stars rated 84+. Build your XI around one of them."
        players={draft.captainCandidates}
        animate={!seen}
        onRevealed={() => setSeen(true)}
        confirmLabel="Choose captain"
        onConfirm={setChoice}
      />
    );
  }

  return (
    <CaptainSetup
      captain={choice}
      pending={confirm.isPending}
      error={error}
      onBack={() => {
        confirm.reset();
        setChoice(null);
      }}
      onConfirm={(formation, slotId) =>
        confirm.mutate(
          { id: draft.id, playerId: choice.id, formation, slotId },
          { onSuccess: () => playCue("confirm") },
        )
      }
    />
  );
}
