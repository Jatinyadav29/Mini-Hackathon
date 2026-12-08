import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "@/lib/initials";
import type { SquadComment } from "@/types";
import { timeAgo } from "../community";

interface CommentItemProps {
  comment: SquadComment;
  /** The squad owner's comments get an "Owner" tag. */
  byOwner: boolean;
  canDelete: boolean;
  deleting: boolean;
  onDelete: () => void;
}

/** One comment: initials emblem, name, time, body; Delete (author or owner) asks first. */
export default function CommentItem({
  comment,
  byOwner,
  canDelete,
  deleting,
  onDelete,
}: CommentItemProps) {
  const [confirm, setConfirm] = useState(false);
  const name = comment.user?.name ?? "Deleted player";

  return (
    <li className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-full bg-sunken font-display text-sm text-brand-bright shadow-[inset_0_0_0_1px_var(--hud-edge)]"
      >
        {initials(name) || "?"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="truncate text-sm font-semibold text-fg">{name}</span>
          {byOwner && <span className="hud-label text-volt">Owner</span>}
          <time
            dateTime={comment.createdAt}
            title={new Date(comment.createdAt).toLocaleString()}
            className="hud-label text-dim"
          >
            {timeAgo(comment.createdAt)}
          </time>
        </p>
        <p className="mt-1 text-sm break-words whitespace-pre-wrap text-dim">{comment.body}</p>

        {canDelete &&
          (confirm ? (
            <div
              role="group"
              aria-label="Delete this comment?"
              className="mt-2 flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="mr-auto text-dim">Delete this comment?</span>
              <Button size="xs" variant="ghost" autoFocus onClick={() => setConfirm(false)}>
                Keep
              </Button>
              <Button size="xs" variant="destructive" disabled={deleting} onClick={onDelete}>
                {deleting ? "Deleting…" : "Delete"}
              </Button>
            </div>
          ) : (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setConfirm(true)}
              aria-label={`Delete comment by ${name}`}
              className="mt-1 -ml-2 text-dim hover:text-danger"
            >
              <Trash2Icon data-icon="inline-start" aria-hidden />
              Delete
            </Button>
          ))}
      </div>
    </li>
  );
}
