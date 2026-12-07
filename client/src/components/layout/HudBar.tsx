import { Link, NavLink, useLocation } from "react-router";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/features/auth/hooks/useSession";
import SoundToggle from "@/features/sound/components/SoundToggle";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AUTH_PATHS, HUD_BAR_ITEMS } from "./navItems";
import UserMenu from "./UserMenu";
import Wordmark from "./Wordmark";

/**
 * The app's top bar (DESIGN.md → HUD bar): a sticky 56px glass strip with the
 * wordmark, the modes (md+; phones get BottomTabs) with a volt rail that snaps
 * to the active one, and the player's status. Signed out it keeps the wordmark
 * and offers Sign in, so share links and the landing page still have a way in.
 */
export default function HudBar() {
  const { user, isPending } = useSession();
  const { pathname } = useLocation();
  const onAuthScreen = AUTH_PATHS.includes(pathname);

  return (
    <header className="sticky top-0 z-(--z-nav) border-b border-hud-edge bg-glass shadow-e2 backdrop-blur-md">
      {/* A thin lit line along the bar's lower rim. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-[15%] bottom-0 h-px bg-linear-to-r from-transparent via-brand-bright/60 to-transparent"
      />
      <div className="mx-auto flex h-14 max-w-page items-center gap-6 px-(--space-gutter)">
        <Wordmark />

        {user && (
          <nav aria-label="Main" className="hidden h-full items-stretch gap-1 md:flex">
            {HUD_BAR_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center px-3 hud-label transition-colors duration-(--dur-fast) outline-none focus-visible:text-fg focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
                    isActive ? "text-fg" : "text-dim hover:text-fg",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {label}
                    {isActive && (
                      <motion.span
                        layoutId="hud-bar-rail"
                        transition={{ type: "spring", ...spring.snap }}
                        aria-hidden
                        className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-volt shadow-[0_0_10px_var(--volt)]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          <SoundToggle />
          {user ? (
            <UserMenu user={user} />
          ) : (
            !isPending &&
            !onAuthScreen && (
              <Button asChild size="sm" variant="secondary" className="font-ui">
                {/* Back to a share link after signing in; from the landing, the default (/draft). */}
                <Link to="/login" state={pathname === "/" ? undefined : { from: pathname }}>
                  Sign in
                </Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
