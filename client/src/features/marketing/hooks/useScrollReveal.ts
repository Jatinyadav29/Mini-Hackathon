import type { RefObject } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../gsap";

/**
 * Scroll-in motion for a page's sections, inside `scope`:
 * - `[data-split]` headings rise word by word out of line masks (SplitText) when they come in.
 * - `[data-reveal]` blocks fade up, batched so things entering together stagger.
 * Each plays once. Nothing is hidden under reduced motion, or before this runs.
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(scope);

        for (const heading of q("[data-split]")) {
          SplitText.create(heading, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.words, {
                yPercent: 120,
                duration: 0.8,
                ease: "power4.out",
                stagger: 0.045,
                scrollTrigger: { trigger: heading, start: "top 88%", once: true },
              }),
          });
        }

        const blocks = q("[data-reveal]");
        gsap.set(blocks, { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch(blocks, {
          start: "top 90%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.08,
              overwrite: true,
            }),
        });
      });
    },
    { scope },
  );
}
