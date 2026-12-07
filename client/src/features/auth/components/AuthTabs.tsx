import { Link, useLocation } from "react-router";
import { motion } from "motion/react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AUTH_TABS, fromState, type AuthMode } from "../authForm";

interface AuthTabsProps {
  mode: AuthMode;
}

/**
 * Sign in | Create account, as a chamfered rail of two links (they are routes, not ARIA tabs).
 * The raised cell under the current one snaps across on a switch. The "back to" target from a
 * share link travels with the switch.
 */
export default function AuthTabs({ mode }: AuthTabsProps) {
  const state = fromState(useLocation().state);

  return (
    <nav aria-label="Account" className="relative">
      <span aria-hidden className="absolute inset-0 bg-sunken [--cut:11px] chamfer" />
      <ul className="relative grid grid-cols-2 p-1">
        {AUTH_TABS.map((tab) => {
          const current = tab.mode === mode;
          return (
            <li key={tab.mode} className="relative">
              {current && (
                <motion.span
                  layoutId="auth-tab-cell"
                  transition={{ type: "spring", ...spring.snap }}
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-b from-surface-3 to-surface-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] [--cut:8px] chamfer"
                >
                  <span className="absolute inset-x-4 bottom-0 h-0.5 bg-brand-bright shadow-[0_0_10px_var(--brand-bright)]" />
                </motion.span>
              )}
              <Link
                to={tab.to}
                state={state}
                replace
                aria-current={current ? "page" : undefined}
                className={cn(
                  "relative flex h-10 items-center justify-center hud-label transition-colors duration-(--dur-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
                  current ? "text-fg" : "text-dim hover:text-fg",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
