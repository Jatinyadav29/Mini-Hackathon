import { CARD_VARIANTS } from "@/components/cards/cardVariants";
import { FORMATIONS } from "@/lib/formation";

export const REPO_URL = "https://github.com/Jatinyadav29/Mini-Hackathon";

export interface AboutStat {
  label: string;
  value: string;
}

/** The readouts on the About feature panel. Counts come from the app's own constants. */
export const ABOUT_STATS: AboutStat[] = [
  { label: "Players", value: "1,000+" },
  { label: "Formations", value: String(FORMATIONS.length) },
  { label: "Card styles", value: String(Object.keys(CARD_VARIANTS).length) },
  { label: "Packs a draft", value: "10" },
];

export interface StackGroup {
  title: string;
  items: string[];
}

/** "Under the hood": the main pieces, grouped by where they run (docs/STACK.md). */
export const STACK_GROUPS: StackGroup[] = [
  {
    title: "Client",
    items: [
      "React 19",
      "TypeScript",
      "Vite",
      "Tailwind CSS v4",
      "shadcn/ui",
      "Redux Toolkit",
      "TanStack Query",
      "Motion",
      "GSAP",
      "dnd-kit",
    ],
  },
  {
    title: "Server",
    items: [
      "Express 5",
      "TypeScript",
      "MongoDB + Mongoose",
      "Redis",
      "Zod",
      "JWT + rotating refresh",
      "pino",
    ],
  },
  { title: "Quality", items: ["Vitest", "Testing Library", "Supertest", "ESLint", "Prettier"] },
];

export type PhaseStatus = "done" | "current" | "next";

export interface RoadmapPhase {
  id: string;
  title: string;
  line: string;
  status: PhaseStatus;
}

/** The rebuild's phases (docs/TODO.md). Move `current` along when a phase ships. */
export const ROADMAP: RoadmapPhase[] = [
  {
    id: "1",
    title: "Foundation",
    line: "TypeScript, a real API, accounts and saved squads",
    status: "done",
  },
  {
    id: "2",
    title: "Game",
    line: "Card designs, formations, chemistry, draft mode",
    status: "done",
  },
  { id: "2.5", title: "UI v2", line: "The matchday menu redesign", status: "done" },
  {
    id: "3",
    title: "Community",
    line: "Public squads, likes, leaderboard, remix, budget mode",
    status: "current",
  },
  { id: "4", title: "Live", line: "Multiplayer drafts, AI squad builder, CI", status: "next" },
];

export interface SocialLink {
  label: string;
  href: string;
  /** SVG path data on a 24×24 box. */
  path: string;
  /** Stroked outline instead of a filled shape. */
  stroke?: boolean;
}

export const MAKER = {
  name: "Jatin Yadav",
  initials: "JY",
  role: "Full-stack developer",
  bio: "I build interactive front ends and the APIs behind them. I care about motion, state that stays out of the way, and UI that feels like a game.",
};

export const SOCIAL_LINKS: SocialLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/Jatinyadav29",
    path: "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jatinyadav2006",
    path: "M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/jy.developer.unleash",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01",
    stroke: true,
  },
];

export const DATA_CREDITS = [
  {
    label: "Player data: FC 24 dataset (Kaggle)",
    href: "https://www.kaggle.com/datasets/stefanoleone992/ea-sports-fc-24-complete-player-dataset",
  },
  { label: "Player images: TheSportsDB", href: "https://www.thesportsdb.com" },
];
