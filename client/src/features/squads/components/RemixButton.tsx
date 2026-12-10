import { useState } from "react";
import { useNavigate } from "react-router";
import { Shuffle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { countLabel } from "@/features/community/community";
import { startRemix } from "@/features/draft/draftSlice";
import { cn } from "@/lib/utils";
import type { Squad } from "@/types";
import { remixDraft } from "../remix";

interface RemixButtonProps {
  squad: Squad;
  className?: string;
}

/**
 * Loads the squad into the builder to change and save as your own (`/draft`, which sends
 * signed-out visitors through sign in and back). If the builder already holds other players,
 * a dialog asks before replacing them. Shows how many times others remixed it.
 */
export default function RemixButton({ squad, className }: RemixButtonProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const picks = useAppSelector((state) => Object.keys(state.draft.activeDraft).length);
  const remixingThis = useAppSelector((state) => state.draft.remixOf?.id === squad.id);
  const count = squad.remixesCount ?? 0;

  const remix = () => {
    dispatch(startRemix(remixDraft(squad)));
    navigate("/draft");
  };

  return (
    <>
      <Button
        variant="outline"
        aria-label={`Remix (${countLabel(count, "remix", "remixes")})`}
        onClick={() => (picks > 0 && !remixingThis ? setConfirming(true) : remix())}
        className={cn(className)}
      >
        <Shuffle data-icon="inline-start" aria-hidden />
        <span>
          Remix · <span className="tabular-nums">{count}</span>
        </span>
      </Button>
      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent className="font-ui">
          <DialogHeader>
            <DialogTitle>Replace your current build?</DialogTitle>
            <DialogDescription>
              The builder has {countLabel(picks, "player")} you haven't saved. Remixing {squad.name}{" "}
              puts its XI on the pitch instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Keep my build</Button>
            </DialogClose>
            <Button variant="volt" onClick={remix}>
              <Shuffle aria-hidden />
              Remix
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
