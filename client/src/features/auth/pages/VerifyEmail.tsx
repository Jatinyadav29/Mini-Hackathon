import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowRightIcon, LinkIcon, LoaderCircle, MailCheckIcon } from "lucide-react";
import StatusView from "@/components/feedback/StatusView";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError } from "@/lib/api";
import { useLinkToken } from "../hooks/useLinkToken";
import { useSession } from "../hooks/useSession";
import { useVerifyEmail } from "../hooks/useVerifyEmail";
import ResendVerificationButton from "../components/ResendVerificationButton";

/** Where to go next: into the app when signed in, to sign in otherwise. */
function NextKey({ signedIn }: { signedIn: boolean }) {
  return (
    <GameButton asChild size="lg" className="w-full">
      <Link to={signedIn ? "/" : "/login"}>
        {signedIn ? "Continue" : "Sign in"} <ArrowRightIcon aria-hidden />
      </Link>
    </GameButton>
  );
}

/**
 * `/verify-email?token=`: spends the token as soon as the page opens (signed in or not), then
 * says how it went. Open to everyone: the link is often opened on another device.
 */
export default function VerifyEmail() {
  const token = useLinkToken();
  const { user } = useSession();
  const verify = useVerifyEmail();
  const { mutate } = verify;
  // A token works once; Strict Mode's second effect run must not spend it again.
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    mutate(token);
  }, [token, mutate]);

  if (token && (verify.isIdle || verify.isPending)) {
    return (
      <p role="status" className="flex items-center gap-2.5 py-6 text-dim">
        <LoaderCircle
          aria-hidden
          className="size-5 animate-spin text-brand-bright motion-reduce:animate-none"
        />
        Confirming your email…
      </p>
    );
  }

  if (verify.isSuccess || user?.emailVerified) {
    return (
      <div className="space-y-5">
        <StatusView
          tone="empty"
          icon={MailCheckIcon}
          size="inline"
          className="py-4"
          title="Email confirmed"
          description={
            user ? "All set. Your account can always be recovered." : "Sign in to carry on."
          }
        />
        <NextKey signedIn={Boolean(user)} />
      </div>
    );
  }

  const expired = verify.error && getApiError(verify.error).code === "EMAIL_TOKEN_INVALID";
  return (
    <div className="space-y-5">
      <StatusView
        tone="error"
        icon={LinkIcon}
        size="inline"
        className="py-4"
        title={
          !token
            ? "This link is incomplete"
            : expired
              ? "This link has expired"
              : "Couldn't confirm"
        }
        description={
          !token || expired
            ? user
              ? "Confirm links work once, for 24 hours. Send yourself a new one."
              : "Confirm links work once, for 24 hours. Sign in to send a new one."
            : getApiError(verify.error).message
        }
      />
      {user ? <ResendVerificationButton /> : <NextKey signedIn={false} />}
    </div>
  );
}
