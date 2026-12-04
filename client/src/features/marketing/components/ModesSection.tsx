import { Link } from "react-router";
import { ArrowUpRight, Layers, Share2, Shuffle, type LucideIcon } from "lucide-react";
import SectionHeading from "./SectionHeading";

interface Mode {
  icon: LucideIcon;
  title: string;
  stat: string;
  statLabel: string;
  text: string;
  to: string;
  cta: string;
}

const MODES: Mode[] = [
  {
    icon: Layers,
    title: "Draft mode",
    stat: "11",
    statLabel: "packs, no rerolls",
    text: "A captain pack of five 84+ stars, then five candidates for every slot. Stars are rare, and 90+ cards walk out.",
    to: "/draft/play",
    cta: "Start a draft",
  },
  {
    icon: Shuffle,
    title: "Free build",
    stat: "33",
    statLabel: "max chemistry",
    text: "Any player in any slot. Drag to swap and watch the chemistry lines light up across five formations.",
    to: "/draft",
    cta: "Open the builder",
  },
  {
    icon: Share2,
    title: "Save and share",
    stat: "1",
    statLabel: "link per squad",
    text: "Keep every squad in your collection, and send a link that opens for anyone, signed in or not.",
    to: "/collection",
    cta: "Your collection",
  },
];

/** The three ways to play, each as a panel with a big number (label over figure). */
export default function ModesSection() {
  return (
    <section
      aria-labelledby="modes-title"
      className="mx-auto max-w-page px-(--space-gutter) pt-(--space-section)"
    >
      <SectionHeading id="modes-title" eyebrow="How you play" title="Three ways to build an XI">
        Draft from packs when you want a story, build freely when you want the perfect team.
      </SectionHeading>

      <ul className="mt-12 grid gap-4 md:grid-cols-3">
        {MODES.map(({ icon: Icon, title, stat, statLabel, text, to, cta }) => (
          <li
            key={title}
            data-reveal
            className="group relative flex flex-col rounded-panel border border-line bg-surface p-6 shadow-e1"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-control bg-brand-soft text-brand-bright">
                <Icon className="size-4.5" aria-hidden />
              </span>
              <h3 className="text-title text-fg">{title}</h3>
            </div>
            <p className="mt-8 text-micro text-dim uppercase">{statLabel}</p>
            <p className="mt-1 font-num text-[3.5rem] leading-none font-bold text-fg nums-tabular">
              {stat}
            </p>
            <p className="mt-4 flex-1 text-small text-dim">{text}</p>
            <Link
              to={to}
              className="mt-6 inline-flex items-center gap-1 self-start rounded-chip text-small font-semibold text-brand-bright outline-none after:absolute after:inset-0 after:rounded-panel focus-visible:after:ring-3 focus-visible:after:ring-ring/60"
            >
              {cta}
              <ArrowUpRight
                className="size-4 transition-transform duration-(--dur-fast) ease-swift group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
