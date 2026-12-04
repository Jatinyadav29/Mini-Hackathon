import type { ReactNode } from "react";

/** A labelled row of playground controls. */
const ControlGroup = ({ label, children }: { label: string; children: ReactNode }) => (
  <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
    <span className="mr-1 w-28 shrink-0 text-caption text-faint uppercase">{label}</span>
    {children}
  </div>
);

export default ControlGroup;
