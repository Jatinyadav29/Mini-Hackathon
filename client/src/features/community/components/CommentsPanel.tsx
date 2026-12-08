import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link, useLocation } from "react-router";
import { MessageSquareIcon } from "lucide-react";
import FormAlert from "@/components/feedback/FormAlert";
import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Squad } from "@/types";
import { canDeleteComment, COMMENT_MAX_LENGTH } from "../community";
import { useComments } from "../hooks/useComments";
import { useDeleteComment, usePostComment } from "../hooks/useCommentMutations";
import CommentItem from "./CommentItem";

interface CommentsPanelProps {
  squad: Squad;
  /** Signed-in viewer's id; signed out gets a "sign in to comment" key instead of the form. */
  viewerId: string | undefined;
  className?: string;
}

/**
 * A public squad's thread: the composer (280 characters, Ctrl/⌘+Enter posts) above the
 * comments, newest first, with "Show older" for the next page.
 */
export default function CommentsPanel({ squad, viewerId, className }: CommentsPanelProps) {
  const location = useLocation();
  const fieldId = useId();
  const counterId = useId();
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("");
  const comments = useComments(squad.id);
  const post = usePostComment(squad.id);
  const remove = useDeleteComment(squad.id);

  const items = comments.data?.pages.flatMap((page) => page.items) ?? [];
  const body = draft.trim();
  const left = COMMENT_MAX_LENGTH - draft.length;
  const error = post.error ?? remove.error;

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!body || post.isPending) return;
    post.mutate(body, {
      onSuccess: () => {
        setDraft("");
        setStatus("Comment posted");
      },
    });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
  };

  return (
    <HudPanel
      title="Comments"
      titleAs="h2"
      tone="none"
      meta={<span className="tabular-nums">{squad.commentsCount}</span>}
      className={className}
    >
      {viewerId ? (
        <form onSubmit={submit} className="grid gap-2">
          <label htmlFor={fieldId} className="sr-only">
            Add a comment
          </label>
          <textarea
            id={fieldId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={COMMENT_MAX_LENGTH}
            rows={3}
            placeholder="Say something about this XI"
            aria-describedby={counterId}
            className="min-h-20 w-full resize-y rounded-control border border-input bg-sunken px-3 py-2 text-sm shadow-e1 outline-none placeholder:text-dim hover:border-hud-edge focus-visible:border-hud-edge-strong focus-visible:ring-3 focus-visible:ring-ring/45"
          />
          <div className="flex items-center justify-between gap-3">
            <span
              id={counterId}
              className={cn("hud-label tabular-nums", left < 20 ? "text-warning" : "text-dim")}
            >
              {left} left
            </span>
            <Button type="submit" size="sm" disabled={!body || post.isPending} data-sound="confirm">
              {post.isPending ? "Posting…" : "Post"}
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" asChild className="w-full">
          <Link to="/login" state={{ from: location.pathname }}>
            <MessageSquareIcon data-icon="inline-start" aria-hidden />
            Sign in to comment
          </Link>
        </Button>
      )}

      {error && (
        <div className="mt-3">
          <FormAlert message={getApiError(error).message} />
        </div>
      )}
      <span role="status" className="sr-only">
        {status}
      </span>

      <div className="mt-4 border-t border-line pt-4">
        {comments.isPending ? (
          <div role="status" aria-label="Loading comments" className="grid gap-4">
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="grid flex-1 gap-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3.5 w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.isError ? (
          <div className="flex items-center justify-between gap-3 text-sm text-dim">
            Comments didn't load.
            <Button size="sm" variant="ghost" onClick={() => void comments.refetch()}>
              Retry
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="text-sm text-dim">No comments yet. Be the first.</p>
        ) : (
          <ul aria-label="Comments" className="divide-y divide-line">
            {items.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                byOwner={comment.user?.id === squad.owner.id}
                canDelete={canDeleteComment(comment, viewerId, squad.owner.id)}
                deleting={remove.isPending && remove.variables === comment.id}
                onDelete={() =>
                  remove.mutate(comment.id, { onSuccess: () => setStatus("Comment deleted") })
                }
              />
            ))}
          </ul>
        )}

        {comments.hasNextPage && (
          <Button
            size="sm"
            variant="ghost"
            className="mt-3 w-full"
            disabled={comments.isFetchingNextPage}
            onClick={() => void comments.fetchNextPage()}
          >
            {comments.isFetchingNextPage ? "Loading…" : "Show older comments"}
          </Button>
        )}
      </div>
    </HudPanel>
  );
}
