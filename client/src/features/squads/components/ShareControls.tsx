import { useState } from "react";
import { Check, Globe, Link2, Lock } from "lucide-react";
import { getApiError } from "@/lib/api";
import type { Squad } from "@/types";
import { useUpdateSquad } from "../hooks/useUpdateSquad";

/** Owner-only: switch a squad between private and public, and copy its share link. */
export default function ShareControls({ squad }: { squad: Squad }) {
  const update = useUpdateSquad(squad.id);
  const [copied, setCopied] = useState(false);
  const isPublic = squad.visibility === "public";

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/squad/${squad.id}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <button
          onClick={() => update.mutate({ visibility: isPublic ? "private" : "public" })}
          disabled={update.isPending}
          className="flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 font-['Kodchasan'] text-xs font-semibold text-zinc-300 transition-transform hover:bg-slate-800 active:scale-95 disabled:cursor-wait disabled:opacity-60 sm:text-sm"
          title={isPublic ? "Anyone with the link can view" : "Only you can view"}
        >
          {isPublic ? <Globe className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
          <span>{isPublic ? "Public" : "Private"}</span>
        </button>
        {isPublic && (
          <button
            onClick={copyLink}
            className="flex cursor-pointer items-center gap-1.5 rounded-2xl bg-blue-600 px-3.5 py-2.5 font-['Kodchasan'] text-xs font-bold text-white transition-transform hover:bg-blue-500 active:scale-95 sm:text-sm"
          >
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            <span>{copied ? "Copied" : "Copy Link"}</span>
          </button>
        )}
      </div>
      {update.isError && (
        <p role="alert" className="text-xs text-red-400">
          {getApiError(update.error).message}
        </p>
      )}
    </div>
  );
}
