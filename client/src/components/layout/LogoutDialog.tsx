import type { RefObject } from "react";
import { LogOutIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { useAppDispatch } from "@/app/hooks";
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
import { useLogout } from "@/features/auth/hooks/useLogout";
import { builderActions } from "@/features/draft/draftSlice";

interface LogoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where focus goes on cancel. Opened from a menu item that's gone by then, so Radix can't tell. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/** Confirms sign out: saved squads stay, both unsaved builder pitches are cleared. */
export default function LogoutDialog({ open, onOpenChange, returnFocusRef }: LogoutDialogProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const logout = useLogout();

  const confirm = () => {
    dispatch(builderActions.free.clearDraft());
    dispatch(builderActions.budget.clearDraft());
    logout.mutate(undefined, { onSettled: () => navigate("/login") });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="font-ui"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>Sign out?</DialogTitle>
          <DialogDescription>
            Your saved squads stay in your account. Players on the builder pitch that you haven't
            saved will be cleared.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button variant="destructive" onClick={confirm}>
            <LogOutIcon aria-hidden />
            Sign out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
