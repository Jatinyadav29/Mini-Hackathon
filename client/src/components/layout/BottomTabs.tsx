import { NavLink } from "react-router";
import { motion } from "motion/react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./navItems";

/**
 * Phone navigation below `md` (DESIGN.md → Mobile bottom tabs): a glass bar of five
 * tabs with Draft raised in the middle as a volt key. A brand-bright rail on the
 * bar's top edge snaps to the active tab. Pads itself for the home indicator.
 */
export default function BottomTabs() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-(--z-nav) grid grid-cols-5 border-t border-hud-edge bg-glass pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-e3 backdrop-blur-md md:hidden"
    >
      {NAV_ITEMS.map(({ to, label, icon: Icon, primary }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn(
              "relative flex min-h-14 flex-col items-center justify-end gap-1 pt-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
              isActive ? "text-fg" : "text-dim",
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="bottom-tabs-rail"
                  transition={{ type: "spring", ...spring.snap }}
                  aria-hidden
                  className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-brand-bright shadow-[0_0_10px_var(--brand-bright)]"
                />
              )}
              {primary ? (
                // clip-path also clips shadows, so the key's underside lives on a filter wrapper.
                <span
                  className={cn(
                    "-mt-7",
                    isActive
                      ? "[filter:drop-shadow(0_4px_0_var(--volt-edge))_drop-shadow(0_0_12px_var(--volt))]"
                      : "drop-shadow-[0_4px_0_var(--volt-edge)]",
                  )}
                >
                  <span className="grid size-12 place-items-center bg-volt bg-linear-to-b from-volt to-[color-mix(in_oklab,var(--volt),var(--volt-edge)_35%)] text-volt-fg [--cut:8px] chamfer">
                    <Icon className="size-5" aria-hidden />
                  </span>
                </span>
              ) : (
                <Icon className={cn("size-5", isActive && "text-brand-bright")} aria-hidden />
              )}
              <span className="hud-label text-[0.6875rem]">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
