import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's stock theme. Without this, our own
 * font sizes (text-h1) would be read as colours and `cn("text-h1", "text-dim")`
 * would drop one of them, and `bg-floodlight` (an image) would knock out the
 * background colour beside it. Keep these lists in step with styles/tokens.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display",
        "h1",
        "h2",
        "h3",
        "title",
        "body",
        "small",
        "caption",
        "micro",
        "rating-xl",
        "rating",
        "stat",
        "menu",
        "readout",
        "readout-sm",
      ],
      radius: ["chip", "control", "panel", "sheet"],
      color: [
        "glass",
        "hud-edge",
        "hud-edge-strong",
        "rank-bronze",
        "rank-silver",
        "rank-gold",
        "rank-elite",
        "rank-legend",
      ],
      shadow: ["e1", "e2", "e3", "glow", "glow-volt", "glow-gold", "glow-danger", "glow-rank"],
      font: ["ui", "num", "display"],
      ease: ["glide", "swift", "surge", "pop", "kick"],
    },
    classGroups: {
      "bg-image": [{ bg: ["floodlight", "stage"] }],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts (last one wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
