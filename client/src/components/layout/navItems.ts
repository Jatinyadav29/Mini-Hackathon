import {
  HammerIcon,
  HomeIcon,
  LayersIcon,
  PlayIcon,
  SwordsIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** The main mode: raised as a volt key in the mobile tab bar. */
  primary?: boolean;
}

/**
 * Signed-in navigation, in mobile tab order. The HUD bar leaves out Home (the
 * wordmark goes there). About is reached from the footer only (DESIGN.md → HUD bar).
 */
export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", icon: HomeIcon },
  { to: "/draft", label: "Build", icon: HammerIcon },
  { to: "/draft/play", label: "Draft", icon: PlayIcon, primary: true },
  { to: "/collection", label: "Squads", icon: LayersIcon },
  { to: "/community", label: "Community", icon: UsersIcon },
];

/** Match is in the HUD bar only: the mobile tab bar is full (it's on the Home menu). */
const MATCH_ITEM: NavItem = { to: "/match", label: "Match", icon: SwordsIcon };

export const HUD_BAR_ITEMS: NavItem[] = [
  NAV_ITEMS[2], // Draft first: the main mode
  NAV_ITEMS[1],
  MATCH_ITEM,
  NAV_ITEMS[3],
  NAV_ITEMS[4],
];

/** Routes whose screen is the sign-in flow: the bar hides its own Sign in key there. */
export const AUTH_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];
