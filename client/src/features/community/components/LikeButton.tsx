import { Link, useLocation } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { HeartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { Squad } from "@/types";
import { countLabel } from "../community";
import { useLikeSquad } from "../hooks/useLikeSquad";

interface LikeButtonProps {
  squad: Squad;
  isOwner: boolean;
  signedIn: boolean;
  className?: string;
}

/**
 * The like key on a public squad: heart and count. Liking fills the heart in volt with a small
 * pop (none under reduced motion). Signed out it goes to sign in and back; owners see the count
 * only, since they can't like their own squad.
 */
export default function LikeButton({ squad, isOwner, signedIn, className }: LikeButtonProps) {
  const location = useLocation();
  const likeSquad = useLikeSquad(squad.id);
  const reduceMotion = useReducedMotion();
  const liked = squad.likedByMe ?? false;
  const count = squad.likesCount;

  if (isOwner) {
    return (
      <p
        className={cn(
          "flex h-10 items-center gap-2 px-1 hud-label text-dim [&_svg]:size-4",
          className,
        )}
      >
        <HeartIcon aria-hidden className={cn(count > 0 && "fill-volt text-volt")} />
        {countLabel(count, "like")}
      </p>
    );
  }

  if (!signedIn) {
    return (
      <Button variant="outline" asChild className={className}>
        <Link
          to="/login"
          state={{ from: location.pathname }}
          aria-label={`Sign in to like (${countLabel(count, "like")})`}
        >
          <HeartIcon data-icon="inline-start" aria-hidden />
          <span>
            Like · <span className="tabular-nums">{count}</span>
          </span>
        </Link>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      aria-pressed={liked}
      aria-label={`${liked ? "Liked" : "Like"} (${countLabel(count, "like")})`}
      data-sound={liked ? "back" : "confirm"}
      onClick={() => likeSquad.mutate(!liked)}
      className={cn(
        "aria-pressed:border-volt/60 aria-pressed:text-fg aria-pressed:shadow-[0_0_18px_-6px_var(--volt)]",
        className,
      )}
    >
      <motion.span
        aria-hidden
        key={liked ? "on" : "off"}
        initial={liked && !reduceMotion ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", ...spring.snap }}
        className="grid place-items-center"
      >
        <HeartIcon className={cn("size-4", liked && "fill-volt text-volt")} />
      </motion.span>
      <span>
        {liked ? "Liked" : "Like"} · <span className="tabular-nums">{count}</span>
      </span>
    </Button>
  );
}
