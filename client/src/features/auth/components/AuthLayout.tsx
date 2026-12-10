import { Outlet, useLocation } from "react-router";
import { motion } from "motion/react";
import { HudPanel } from "@/components/ui/HudPanel";
import { duration, ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AUTH_COPY, authScreen, isAuthMode } from "../authForm";
import AuthArt from "./AuthArt";
import AuthTabs from "./AuthTabs";
import GoogleSignIn from "./GoogleSignIn";

/**
 * The sign-in screen (`/login` and `/register`): art and what an account unlocks on the left
 * (lg+), and one feature panel with the Sign in | Create account rail, a heading and the form on
 * the right. The two routes share this layout (and one transition key), so a tab switch swaps
 * the form in place while the art, rail and "Continue with Google" stay put. The email-link screens (forgot / reset
 * password, confirm email) use the same panel without the rail.
 */
export default function AuthLayout() {
  const { pathname } = useLocation();
  const screen = authScreen(pathname);
  const copy = AUTH_COPY[screen];

  return (
    <div className="bg-stage">
      <div className="mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-page items-center gap-12 px-(--space-gutter) py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-16 xl:gap-24">
        <AuthArt className="hidden lg:block" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: duration.slow, ease: ease.glide }}
          className="mx-auto w-full max-w-md lg:max-w-none"
        >
          <HudPanel feature tone="volt" pad="none" aria-labelledby="auth-title">
            <div className="p-6 sm:p-8">
              {isAuthMode(screen) && <AuthTabs mode={screen} />}
              <p className={cn("hud-label text-volt", isAuthMode(screen) && "mt-8")}>
                {copy.kicker}
              </p>
              <h1 id="auth-title" className="mt-2 display-game text-5xl leading-[0.9] text-fg">
                {copy.title}
              </h1>
              <p className="mt-3 text-dim">{copy.line}</p>
              <motion.div
                key={screen}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: duration.base, ease: ease.glide }}
                className="mt-7"
              >
                <Outlet />
              </motion.div>
              {isAuthMode(screen) && <GoogleSignIn />}
            </div>
          </HudPanel>
        </motion.div>
      </div>
    </div>
  );
}
