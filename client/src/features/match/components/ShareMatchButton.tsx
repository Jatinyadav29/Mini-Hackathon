import { useState } from "react";
import { CheckIcon, LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { matchShareUrl } from "@/lib/shareLinks";

/**
 * Copies the report's share link (public matches only), which shows a score card in link
 * previews. The key says "Copied" for a moment.
 */
export default function ShareMatchButton({ matchId }: { matchId: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(matchShareUrl(matchId));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (permissions, insecure context): the address bar still has the link.
    }
  };

  return (
    <Button variant="outline" onClick={() => void copy()}>
      {copied ? (
        <CheckIcon data-icon="inline-start" aria-hidden />
      ) : (
        <LinkIcon data-icon="inline-start" aria-hidden />
      )}
      <span aria-live="polite">{copied ? "Copied" : "Copy link"}</span>
    </Button>
  );
}
