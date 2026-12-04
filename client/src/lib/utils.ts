import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's stock theme. Without this, our own
 * font sizes (text-h1) would be read as colours and `cn("text-h1", "text-dim")`
 * would drop one of them. Keep these lists in step with styles/tokens.css.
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
      ],
      radius: ["chip", "control", "panel", "sheet"],
      shadow: ["e1", "e2", "e3", "glow", "glow-volt", "glow-gold", "glow-danger"],
      font: ["ui", "num"],
      ease: ["glide", "swift", "surge", "pop"],
    },
  },
});

/** Joins class names and resolves Tailwind conflicts (last one wins). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
