import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DownloadIcon, LoaderCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Squad } from "@/types";
import {
  downloadDataUrl,
  EXPORT_BACKGROUND,
  EXPORT_PIXEL_RATIO,
  exportFileName,
  IMAGE_PLACEHOLDER,
  imagesSettled,
  webFontCss,
} from "../exportImage";
import SquadExportFrame from "./SquadExportFrame";

type Status = "idle" | "saving" | "failed";

/**
 * "Save image": renders `SquadExportFrame` out of sight, waits for fonts and card art, captures
 * it with html-to-image (loaded on first use) and downloads `<squad-name>.png`.
 *
 * The frame sits in the viewport under a transparent wrapper rather than off-screen, because the
 * cards' lazy images only load near the viewport. The capture clones the frame alone, so the
 * wrapper's opacity doesn't reach the PNG.
 */
export default function ExportImageButton({ squad }: { squad: Squad }) {
  const [status, setStatus] = useState<Status>("idle");
  const frameRef = useRef<HTMLDivElement>(null);
  const saving = status === "saving";

  useEffect(() => {
    if (!saving) return;
    let cancelled = false;

    (async () => {
      const node = frameRef.current;
      if (!node) return;
      try {
        const [{ toPng }, fontEmbedCSS] = await Promise.all([
          import("html-to-image"),
          webFontCss(),
          document.fonts.ready,
        ]);
        await imagesSettled(node);
        const dataUrl = await toPng(node, {
          pixelRatio: EXPORT_PIXEL_RATIO,
          backgroundColor: EXPORT_BACKGROUND,
          fontEmbedCSS,
          imagePlaceholder: IMAGE_PLACEHOLDER,
        });
        if (cancelled) return;
        downloadDataUrl(dataUrl, exportFileName(squad.name));
        setStatus("idle");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [saving, squad.name]);

  return (
    <>
      <Button variant="outline" onClick={() => setStatus("saving")} disabled={saving}>
        {saving ? (
          <LoaderCircleIcon
            data-icon="inline-start"
            aria-hidden
            className="animate-spin motion-reduce:animate-none"
          />
        ) : (
          <DownloadIcon data-icon="inline-start" aria-hidden />
        )}
        <span aria-live="polite">
          {saving ? "Saving…" : status === "failed" ? "Couldn't save, retry" : "Save image"}
        </span>
      </Button>
      {saving &&
        createPortal(
          <div aria-hidden inert className="pointer-events-none fixed top-0 left-0 -z-50 opacity-0">
            <SquadExportFrame squad={squad} ref={frameRef} />
          </div>,
          document.body,
        )}
    </>
  );
}
