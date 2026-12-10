import { MailIcon } from "lucide-react";
import { GameButton } from "@/components/ui/GameButton";
import { getApiError } from "@/lib/api";
import { useResendVerification } from "../hooks/useResendVerification";

/** "Send a new link" for the signed-in user, with the outcome announced under it. */
export default function ResendVerificationButton() {
  const resend = useResendVerification();
  const error = resend.error ? getApiError(resend.error) : null;

  return (
    <div className="space-y-3">
      <GameButton
        size="lg"
        className="w-full"
        disabled={resend.isPending || resend.isSuccess}
        onClick={() => resend.mutate()}
      >
        <MailIcon aria-hidden />
        {resend.isSuccess ? "Sent" : resend.isPending ? "Sending…" : "Send a new link"}
      </GameButton>
      <p role="status" className="min-h-5 text-center text-sm text-dim">
        {resend.isSuccess
          ? "Check your inbox (and spam) for the new link."
          : error?.code === "RATE_LIMITED"
            ? "Too many tries. Try again later."
            : (error?.message ?? "")}
      </p>
    </div>
  );
}
