import type { ReactNode } from "react";

type SectionProps = { id: string; title: string; description?: string; children: ReactNode };

/** One block of the token sheet, with an anchor for the side index. */
const Section = ({ id, title, description, children }: SectionProps) => (
  <section id={id} className="scroll-mt-8 border-t border-line pt-10">
    <header className="mb-6 max-w-2xl">
      <h2 className="display-game text-[2rem] leading-none text-fg">{title}</h2>
      {description && <p className="mt-2 text-small text-dim">{description}</p>}
    </header>
    {children}
  </section>
);

export default Section;
