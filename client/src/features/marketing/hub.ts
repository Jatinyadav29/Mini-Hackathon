import {
  CoinsIcon,
  HammerIcon,
  LayersIcon,
  SwordsIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { HudTone } from "@/components/ui/HudPanel";

export interface HubAction {
  to: string;
  label: string;
}

/**
 * The hero tile's one volt key. Signed out it goes to sign up (draft mode needs an account);
 * signed in it starts a draft.
 */
export function heroAction(signedIn: boolean): HubAction {
  return signedIn
    ? { to: "/draft/play", label: "Play draft" }
    : { to: "/register", label: "Start drafting" };
}

/** The line above the menu title: a greeting by first name, or what the app is. */
export function hubGreeting(name: string | undefined): string {
  const first = name?.trim().split(/\s+/)[0];
  return first ? `Welcome back, ${first}` : "Football squad draft";
}

/**
 * The My squads tile's line. `count` is undefined while the list loads, when it failed or
 * when signed out: then it says what the tile is instead of a number.
 */
export function squadsLine(count: number | undefined): string {
  if (count === undefined) return "Saved XIs and share links.";
  if (count === 0) return "No squads yet. Your first save lands here.";
  return `${count} saved ${count === 1 ? "squad" : "squads"}, each with a share link.`;
}

export interface HubTileDef {
  id: "build" | "budget" | "match" | "squads" | "community";
  title: string;
  /** Static line; My squads replaces it with `squadsLine()`. */
  line: string;
  icon: LucideIcon;
  tone: HudTone;
  /** Route, or absent for a locked mode (none right now; the tile still supports it). */
  to?: string;
}

/** The secondary tiles, top to bottom (DESIGN.md → Menu hub). */
export const HUB_TILES: HubTileDef[] = [
  {
    id: "build",
    title: "Free build",
    line: "Any player, any slot, five formations.",
    icon: HammerIcon,
    tone: "brand",
    to: "/draft",
  },
  {
    id: "budget",
    title: "Budget build",
    line: "Every player has a price. Best XI under the cap.",
    icon: CoinsIcon,
    tone: "elite",
    to: "/draft/budget",
  },
  {
    id: "match",
    title: "Match",
    line: "Your XI against any public squad, minute by minute.",
    icon: SwordsIcon,
    tone: "danger",
    to: "/match",
  },
  {
    id: "squads",
    title: "My squads",
    line: squadsLine(undefined),
    icon: LayersIcon,
    tone: "gold",
    to: "/collection",
  },
  {
    id: "community",
    title: "Community",
    line: "Browse public squads, like them and comment.",
    icon: UsersIcon,
    tone: "volt",
    to: "/community",
  },
];

/** The hero tile's facts, shown as HUD readouts. */
export const HERO_FACTS = [
  { label: "Packs", value: "11" },
  { label: "Formations", value: "5" },
  { label: "Card designs", value: "10" },
] as const;
