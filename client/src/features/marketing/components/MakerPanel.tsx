import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { MAKER, SOCIAL_LINKS } from "../about";

/** Who built it: an initials emblem, name, role, a short bio and the social keys. */
export default function MakerPanel() {
  return (
    <HudPanel title="The maker" titleAs="h2" tone="gold" className="h-full">
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="grid size-16 shrink-0 place-items-center bg-linear-to-b from-surface-3 to-sunken display-game text-3xl text-rank-gold shadow-[inset_0_0_0_1px_var(--hud-edge)] [--cut:10px] chamfer"
        >
          {MAKER.initials}
        </span>
        <div className="min-w-0">
          <p className="display-game text-[1.75rem] leading-none text-fg">{MAKER.name}</p>
          <p className="mt-1.5 text-small text-dim">{MAKER.role}</p>
        </div>
      </div>

      <p className="mt-5 text-small text-dim">{MAKER.bio}</p>

      <ul className="mt-5 flex gap-2.5" aria-label="Find me on">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.label}>
            <Button variant="secondary" size="icon" asChild>
              <a href={link.href} target="_blank" rel="noreferrer">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden
                  className={
                    link.stroke
                      ? "fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]"
                      : "fill-current"
                  }
                >
                  <path d={link.path} />
                </svg>
                <span className="sr-only">{link.label} (opens in a new tab)</span>
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </HudPanel>
  );
}
