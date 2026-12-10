import { useState } from "react";
import { useLocation } from "react-router";
import { MailWarningIcon, XIcon } from "lucide-react";
import { getApiError } from "@/lib/api";
import { useResendVerification } from "../hooks/useResendVerification";
import { useSession } from "../hooks/useSession";
import { bannerHiddenOn, dismissBanner, isBannerDismissed } from "../verifyBanner";

/**
 * A slim strip under the HUD bar while the signed-in user's email is unconfirmed: what to do,
 * a Resend key and a dismiss (for this session). Nothing is locked meanwhile (DECISIONS 056).
 */
export default function VerifyEmailBanner() {
  const { user } = useSession();
  const { pathname } = useLocation();
  const resend = useResendVerification();
  const [dismissedId, setDismissedId] = useState<string | null>(null);

  if (!user || user.emailVerified || bannerHiddenOn(pathname)) return null;
  if (dismissedId === user.id || isBannerDismissed(user.id)) return null;

  const error = resend.error ? getApiError(resend.error) : null;
  const message = resend.isSuccess
    ? `Sent. Check ${user.email} (and spam).`
    : error?.code === "RATE_LIMITED"
      ? "Too many tries. Try again later."
      : (error?.message ?? null);

  return (
    <aside aria-label="Confirm your email" className="relative border-b border-hud-edge bg-sunken">
      <span aria-hidden className="absolute inset-y-0 left-0 w-0.75 bg-volt" />
      <div className="mx-auto flex max-w-page items-center gap-3 px-(--space-gutter) py-2 text-sm">
        <MailWarningIcon aria-hidden className="size-4 shrink-0 text-volt" />
        <p className="min-w-0 flex-1 text-dim">
          <span role="status">
            {message ?? (
              <>
                Confirm your email: we sent a link to{" "}
                <span className="break-all text-fg">{user.email}</span>.
              </>
            )}
          </span>
        </p>
        {!resend.isSuccess && (
          <button
            type="button"
            onClick={() => resend.mutate()}
            disabled={resend.isPending}
            className="shrink-0 cursor-pointer rounded-control px-2 py-1 font-medium text-brand-bright outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-default disabled:opacity-60"
          >
            {resend.isPending ? "Sending…" : "Resend"}
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            dismissBanner(user.id);
            setDismissedId(user.id);
          }}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-control text-dim outline-none hover:text-fg focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </div>
    </aside>
  );
}
