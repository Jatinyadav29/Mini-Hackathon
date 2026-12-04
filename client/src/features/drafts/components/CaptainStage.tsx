import { useState } from "react";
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
        title="Captain pack"
        subtitle="Choose the player to build your XI around."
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
        confirm.mutate({ id: draft.id, playerId: choice.id, formation, slotId })
      }
    />
  );
}
