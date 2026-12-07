import { Link } from "react-router";
import { ArrowUpRightIcon } from "lucide-react";
import Wordmark from "./Wordmark";

const REPO = "https://github.com/Jatinyadav29/Mini-Hackathon";

type FooterLink = { label: string } & ({ to: string } | { href: string });

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Project",
    links: [
      // About is reached from here only (DESIGN.md → HUD bar).
      { label: "About", to: "/about" },
      { label: "Source on GitHub", href: REPO },
      { label: "Docs", href: `${REPO}/tree/main/docs` },
    ],
  },
  {
    title: "Data credits",
    links: [
      {
        label: "Player data: FC 24 dataset (Kaggle)",
        href: "https://www.kaggle.com/datasets/stefanoleone992/ea-sports-fc-24-complete-player-dataset",
      },
      { label: "Player images: TheSportsDB", href: "https://www.thesportsdb.com" },
    ],
  },
];

const linkClass =
  "inline-flex items-center gap-1 rounded-chip text-small text-dim transition-colors duration-(--dur-fast) outline-none hover:text-fg focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-ring/60";

/** Site footer: what this is, the project links and the data credits. */
export default function Footer() {
  return (
    <footer className="border-t border-hud-edge bg-sunken font-ui">
      <div className="mx-auto grid max-w-page gap-10 px-(--space-gutter) py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-xs space-y-3 sm:col-span-2 lg:col-span-1">
          <Wordmark className="text-2xl" />
          <p className="text-small text-dim">
            Draft, build and share football squads. A fan project inspired by EA Sports FC, not
            affiliated with or endorsed by EA.
          </p>
        </div>

        {COLUMNS.map(({ title, links }) => (
          <div key={title} className="space-y-3">
            <h2 className="hud-label text-fg">{title}</h2>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.label}>
                  {"to" in link ? (
                    <Link to={link.to} className={linkClass}>
                      {link.label}
                    </Link>
                  ) : (
                    <a href={link.href} target="_blank" rel="noreferrer" className={linkClass}>
                      {link.label}
                      <ArrowUpRightIcon className="size-3.5 text-faint" aria-hidden />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <p className="mx-auto flex max-w-page flex-col gap-1 px-(--space-gutter) py-5 text-caption text-dim sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} Jatin Yadav</span>
          <span>Started at the Sheryians Coding School mini-hackathon</span>
        </p>
      </div>
    </footer>
  );
}
